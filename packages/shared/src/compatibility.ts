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

// Official ratings by model, for catalog items that have no specs.tdp.
// CPUs: AMD TDP, Intel Processor Base Power. GPUs: reference total board power.
// More specific patterns come first ("5060 Ti" before "5060").
const CPU_POWER: [RegExp, number][] = [
  [/ryzen\s*9\s*(?:9950x3d|9950x|7950x3d|7950x|7900x)\b/, 170],
  [/ryzen\s*9\s*(?:9900x3d|9900x|7900x3d)\b/, 120],
  [/ryzen\s*7\s*(?:9800x3d|7800x3d)\b/, 120],
  [/ryzen\s*[79]\s*(?:5800x3d|5800x|5900x|5950x)\b/, 105],
  [/ryzen\s*[3579]\b/, 65],
  [/\b(?:i[3579]-?\d{4,5}k[fs]?|ultra\s*[579]\s*\d{3}k(?:f)?)\b/, 125],
  [/\b(?:i[3579]-?\d{4,5}[a-z]*|ultra\s*[579]\s*\d{3}[a-z]*)\b/, 65],
];
const GPU_POWER: [RegExp, number][] = [
  [/rtx\s*5090/, 575], [/rtx\s*5080/, 360], [/rtx\s*5070\s*ti/, 300], [/rtx\s*5070/, 250],
  [/rtx\s*5060\s*ti/, 180], [/rtx\s*5060/, 145], [/rtx\s*5050/, 130],
  [/rtx\s*4090/, 450], [/rtx\s*4080/, 320], [/rtx\s*4070\s*ti/, 285], [/rtx\s*4070\s*super/, 220], [/rtx\s*4070/, 200],
  [/rtx\s*4060\s*ti/, 160], [/rtx\s*4060/, 115],
  [/rtx\s*3090/, 350], [/rtx\s*3080\s*ti/, 350], [/rtx\s*3080/, 320], [/rtx\s*3070\s*ti/, 290], [/rtx\s*3070/, 220],
  [/rtx\s*3060\s*ti/, 200], [/rtx\s*3060/, 170], [/rtx\s*3050/, 130],
  [/rtx\s*2080/, 225], [/rtx\s*2070\s*super/, 215], [/rtx\s*2070/, 175], [/rtx\s*2060\s*super/, 175], [/rtx\s*2060/, 160],
  [/gtx\s*1660\s*super/, 125], [/gtx\s*1660/, 120], [/gtx\s*1650/, 75], [/gtx\s*1050/, 75],
  [/rx\s*9070\s*xt/, 304], [/rx\s*9070/, 220], [/rx\s*9060\s*xt/, 160],
  [/rx\s*7900\s*xtx/, 355], [/rx\s*7900\s*xt/, 315], [/rx\s*7800\s*xt/, 263], [/rx\s*7700\s*xt/, 245], [/rx\s*7600/, 165],
  [/rx\s*6950/, 335], [/rx\s*6900/, 300], [/rx\s*6800\s*xt/, 300], [/rx\s*6800/, 250], [/rx\s*67[05]0/, 230],
  [/rx\s*66[05]0\s*xt/, 176], [/rx\s*6600/, 132], [/rx\s*6500/, 107], [/rx\s*5[78]0/, 185],
];
function powerOf(p: Product | undefined, table: [RegExp, number][]): number {
  if (!p) return 0;
  const spec = Number(p.specs?.tdp);
  if (Number.isFinite(spec) && spec > 0) return spec;
  const name = p.name.toLowerCase().replace(/™|®/g, "");
  for (const [re, w] of table) if (re.test(name)) return w;
  return 0;
}
/** CPU power in watts: specs.tdp when set, otherwise the official rating for the model; 0 when unknown. */
export const cpuPowerOf = (cpu?: Product) => powerOf(cpu, CPU_POWER);
/** GPU board power in watts: specs.tdp when set, otherwise the reference rating for the model; 0 when unknown. */
export const gpuPowerOf = (gpu?: Product) => powerOf(gpu, GPU_POWER);

export function evaluateBuildCompatibility(sel: BuilderSelection): CompatibilityResult {
  const issues: CompatibilityIssue[] = [];

  const cpuTdp = cpuPowerOf(sel.cpu);
  const gpuTdp = gpuPowerOf(sel.gpu);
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
