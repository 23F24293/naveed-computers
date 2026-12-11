import type { Product } from "./types";

export interface BuilderSelection {
  cpu?: Product;
  motherboard?: Product;
  gpu?: Product;
  ram?: Product;
  storage?: Product;
  psu?: Product;
  pcCase?: Product;
  cooler?: Product;
  monitor?: Product;
}

export interface CompatibilityIssue {
  severity: "error" | "warning";
  code: string;
  message: string;
}

export interface CompatibilityResult {
  compatible: boolean;
  estimatedWattage: number;
  recommendedPsuWatts: number;
  psuWattage: number;
  headroomPercent: number;
  issues: CompatibilityIssue[];
}

/**
 * A PSU's rated wattage. Uses specs.wattage when set; imported catalog items often lack it,
 * so fall back to the wattage written in the name or highlights (e.g. "MWE Gold 1250 V2 1250W").
 * Returns 0 when it cannot be determined.
 */
export function psuWattageOf(psu?: Product): number {
  if (!psu) return 0;
  const spec = Number(psu.specs?.wattage);
  if (Number.isFinite(spec) && spec > 0) return spec;
  const text = [psu.name, ...(psu.highlights ?? [])].join(" ");
  const pick = (re: RegExp, ok: (w: number) => boolean) => {
    const ws = [...text.matchAll(re)].map((m) => Number(m[1])).filter(ok);
    return ws.length ? Math.max(...ws) : 0;
  };
  // "750W", "EG1000W", "500 Watt"
  const explicit = pick(/(?<!\d)(\d{3,4})\s?(?:W|Watts?)\b/gi, (w) => w >= 200 && w <= 2000);
  if (explicit) return explicit;
  // Model numbers that carry the rating: "RM1000e", "N500", "Attis 650X", "CX750M"
  return pick(/(?<!\d)(\d{3,4})(?!\d)/g, (w) => w >= 300 && w <= 1600 && w % 50 === 0);
}

export function evaluateBuildCompatibility(sel: BuilderSelection): CompatibilityResult {
  const issues: CompatibilityIssue[] = [];

  const cpuTdp = Number(sel.cpu?.specs.tdp ?? 0);
  const gpuTdp = Number(sel.gpu?.specs.tdp ?? 0);
  const baseSystemWatts = sel.motherboard || sel.ram || sel.storage ? 85 : 0;
  const estimatedWattage = cpuTdp + gpuTdp + baseSystemWatts;
  const recommendedPsuWatts = estimatedWattage > 0 ? Math.ceil((estimatedWattage * 1.35) / 50) * 50 : 0;
  const psuWattage = psuWattageOf(sel.psu);
  const headroomPercent =
    psuWattage > 0 && estimatedWattage > 0
      ? Math.max(0, Math.round(((psuWattage - estimatedWattage) / psuWattage) * 100))
      : 0;

  if (sel.cpu && sel.motherboard) {
    const cpuSocket = sel.cpu.specs.socket;
    const moboSocket = sel.motherboard.specs.socket;
    if (cpuSocket && moboSocket && cpuSocket !== moboSocket) {
      issues.push({
        severity: "error",
        code: "SOCKET_MISMATCH",
        message: `${sel.cpu.name} (${cpuSocket}) does not fit ${sel.motherboard.name} (${moboSocket}).`,
      });
    }
  }

  if (sel.ram && sel.motherboard) {
    const ramType = sel.ram.specs.ramType;
    const moboRam = sel.motherboard.specs.ramType;
    if (ramType && moboRam && ramType !== moboRam) {
      issues.push({
        severity: "error",
        code: "RAM_TYPE_MISMATCH",
        message: `${sel.ram.name} (${ramType}) is incompatible with ${sel.motherboard.name} (${moboRam}).`,
      });
    }
  }

  if (sel.gpu && sel.pcCase) {
    const gpuLen = Number(sel.gpu.specs.gpuLengthMm ?? 0);
    const maxLen = Number(sel.pcCase.specs.maxGpuLengthMm ?? 999);
    if (gpuLen > maxLen) {
      issues.push({
        severity: "error",
        code: "GPU_CLEARANCE",
        message: `${sel.gpu.name} (${gpuLen}mm) exceeds ${sel.pcCase.name} max GPU clearance (${maxLen}mm).`,
      });
    }
  }

  // Unknown wattage (0) can't be checked, so it is not reported as underpowered.
  if (sel.psu && psuWattage > 0 && estimatedWattage > 0) {
    if (psuWattage < estimatedWattage) {
      issues.push({
        severity: "error",
        code: "PSU_UNDERPOWERED",
        message: `${sel.psu.name} (${psuWattage}W) is below estimated system draw (${estimatedWattage}W). Choose at least ${recommendedPsuWatts}W.`,
      });
    } else if (psuWattage < recommendedPsuWatts) {
      issues.push({
        severity: "warning",
        code: "PSU_TIGHT_HEADROOM",
        message: `Power headroom is tight (${psuWattage}W vs ${recommendedPsuWatts}W recommended for peak boost).`,
      });
    }
  }

  if (sel.cpu && sel.cooler) {
    const cTdp = Number(sel.cooler.specs.coolerTdp ?? 250);
    if (cpuTdp > cTdp) {
      issues.push({
        severity: "warning",
        code: "COOLER_THERMALS",
        message: `${sel.cooler.name} is rated up to ${cTdp}W; ${sel.cpu.name} can boost higher under sustained load.`,
      });
    }
  }

  return {
    compatible: !issues.some((i) => i.severity === "error"),
    estimatedWattage,
    recommendedPsuWatts,
    psuWattage,
    headroomPercent,
    issues,
  };
}
