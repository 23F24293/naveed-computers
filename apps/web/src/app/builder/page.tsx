"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  MessageCircle,
  RotateCcw,
  ShoppingCart,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  evaluateBuildCompatibility,
  type BuilderSelection,
  type CategorySlug,
  type Product,
} from "@naveed/shared";
import PageShell from "@/components/PageShell";
import BuilderRigDiagram, { type BuilderSlotKey } from "@/components/BuilderRigDiagram";
import { HardwareArt } from "@/components/HardwareArt";
import { useStore } from "@/context/StoreContext";
import { formatLac, formatPKR, whatsappLink } from "@/lib/format";

const SLOTS: { key: BuilderSlotKey; label: string; category: CategorySlug; required?: boolean }[] = [
  { key: "cpu", label: "Processor (CPU)", category: "processors", required: true },
  { key: "motherboard", label: "Motherboard", category: "motherboards", required: true },
  { key: "gpu", label: "Graphics Card", category: "graphics-cards", required: true },
  { key: "ram", label: "Memory (RAM)", category: "memory", required: true },
  { key: "storage", label: "Storage (NVMe)", category: "storage", required: true },
  { key: "psu", label: "Power Supply", category: "power-supplies", required: true },
  { key: "pcCase", label: "PC Case", category: "cases", required: true },
  { key: "cooler", label: "CPU Cooler", category: "coolers" },
  { key: "monitor", label: "Gaming Monitor", category: "monitors" },
];

export default function BuilderPage() {
  const { products, addToCart, showToast } = useStore();
  const [activeSlot, setActiveSlot] = useState<BuilderSlotKey>("cpu");
  const [selection, setSelection] = useState<BuilderSelection>({});

  const compat = useMemo(() => evaluateBuildCompatibility(selection), [selection]);

  const total = useMemo(
    () =>
      Object.values(selection).reduce((sum, p) => sum + (p ? p.price : 0), 0),
    [selection]
  );

  const selectedCount = Object.values(selection).filter(Boolean).length;
  const activeMeta = SLOTS.find((s) => s.key === activeSlot)!;

  const slotProducts = useMemo(() => {
    return products.filter((p) => p.category === activeMeta.category && p.status !== "DRAFT");
  }, [products, activeMeta.category]);

  const pickPart = (part: Product) => {
    setSelection((prev) => ({ ...prev, [activeSlot]: part }));
    const idx = SLOTS.findIndex((s) => s.key === activeSlot);
    if (idx !== -1 && idx + 1 < SLOTS.length) {
      setActiveSlot(SLOTS[idx + 1].key);
    }
  };

  const loadPreset = (tier: "budget" | "mid" | "ultra") => {
    const bySlug = (slug: string) => products.find((p) => p.slug === slug);
    if (tier === "budget") {
      setSelection({
        cpu: bySlug("amd-ryzen-5-5600"),
        motherboard: bySlug("msi-b550m-pro-vdh-wifi"),
        gpu: bySlug("zotac-rtx-3060-12gb"),
        ram: bySlug("corsair-vengeance-lpx-16gb-ddr4"),
        storage: bySlug("samsung-980-1tb-nvme"),
        psu: bySlug("corsair-cx650-bronze"),
        pcCase: bySlug("lian-li-lancool-207"),
      });
    } else if (tier === "mid") {
      setSelection({
        cpu: bySlug("intel-core-i5-14400f"),
        motherboard: bySlug("gigabyte-b760m-aorus-elite"),
        gpu: bySlug("msi-ventus-rtx-5060"),
        ram: bySlug("corsair-vengeance-32"),
        storage: bySlug("samsung-980-1tb-nvme"),
        psu: bySlug("corsair-cx650-bronze"),
        pcCase: bySlug("lian-li-lancool-207"),
      });
    } else {
      setSelection({
        cpu: bySlug("ryzen-7-7800x3d"),
        motherboard: bySlug("asus-tuf-b650m-plus-wifi"),
        gpu: bySlug("asus-dual-rtx-5070"),
        ram: bySlug("corsair-vengeance-32"),
        storage: bySlug("samsung-980-1tb-nvme"),
        psu: bySlug("msi-mag-a850gl-pcie5"),
        pcCase: bySlug("nzxt-h6-flow-rgb"),
        cooler: bySlug("nzxt-kraken-240-rgb"),
      });
    }
    showToast(`Loaded ${tier.toUpperCase()} preset`);
  };

  const whatsappText = useMemo(() => {
    const lines = SLOTS.map((s) => {
      const p = selection[s.key];
      return p ? `- ${s.label}: ${p.name} (${formatPKR(p.price)})` : null;
    }).filter(Boolean);
    return `Hi Naveed Computers, please confirm my Custom PC Build quote (valid 3 days):\n${lines.join("\n")}\nTotal: ${formatPKR(total)} (${formatLac(total)})`;
  }, [selection, total]);

  const handleOrderBuild = () => {
    if (selectedCount === 0) return;
    if (!compat.compatible) {
      showToast("Fix compatibility error before ordering");
      return;
    }
    addToCart({
      itemType: "custom-build",
      slug: `custom-${Date.now()}`,
      title: `Custom PC Build (${selectedCount} parts)`,
      subtitle: `${selection.cpu?.name ?? "Custom"} · ${selection.gpu?.name ?? "Rig"}`,
      price: total,
    });
  };

  const powerPercent =
    compat.psuWattage > 0 ? Math.min(100, Math.round((compat.estimatedWattage / compat.psuWattage) * 100)) : 0;

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">Live Compatibility Engine</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-[42px]">Custom PC Builder</h1>
            <p className="mt-2 text-muted">
              Click any slot on the board or list. Socket, DDR4/DDR5, GPU clearance, and PSU wattage update in real time.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => loadPreset("budget")} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 font-mono text-xs hover:border-lime hover:text-lime">
              <Sparkles size={13} className="text-lime" aria-hidden="true" /> Budget 1080p
            </button>
            <button onClick={() => loadPreset("mid")} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 font-mono text-xs hover:border-lime hover:text-lime">
              <Sparkles size={13} className="text-lime" aria-hidden="true" /> Competitive 240Hz
            </button>
            <button onClick={() => loadPreset("ultra")} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 font-mono text-xs hover:border-lime hover:text-lime">
              <Sparkles size={13} className="text-lime" aria-hidden="true" /> Ultra 1440p
            </button>
            <button
              onClick={() => setSelection({})}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 font-mono text-xs text-muted hover:border-lime hover:text-fg"
            >
              <RotateCcw size={13} aria-hidden="true" /> Clear
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[310px_1fr_320px]">
          {/* Left: component slots */}
          <div className="space-y-2 rounded-3xl border border-line bg-surface/90 p-3">
            {SLOTS.map((s) => {
              const picked = selection[s.key];
              const active = activeSlot === s.key;
              return (
                <button
                  key={s.key}
                  onClick={() => setActiveSlot(s.key)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left transition ${
                    active
                      ? "border-lime bg-lime/10 shadow-[0_0_20px_rgb(124_92_255/0.16)]"
                      : "border-transparent bg-bg/60 hover:border-line"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                      {s.label} {s.required ? "*" : ""}
                    </p>
                    <p className={`truncate text-sm font-medium ${picked ? "text-fg" : "text-muted"}`}>
                      {picked ? picked.name : "Choose component →"}
                    </p>
                  </div>
                  {picked ? (
                    <span className="shrink-0 font-mono text-xs font-bold text-lime">{formatLac(picked.price)}</span>
                  ) : (
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-line" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Center: SVG Wiring Diagram + Part Picker */}
          <div className="space-y-6">
            <div className="glow-card p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-widest text-lime">
                  Live Rig Schematic · {selectedCount}/{SLOTS.length} Installed
                </span>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs ${
                  compat.compatible ? "bg-lime/20 text-lime" : "bg-red-500/15 text-red-400"
                }`}>
                  {compat.compatible ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                  {compat.compatible ? "All checks passed" : "Compatibility conflict"}
                </span>
              </div>
              <BuilderRigDiagram sel={selection} activeSlot={activeSlot} onSelectSlot={setActiveSlot} />
            </div>

            {/* Part picker for active slot */}
            <div className="rounded-3xl border border-line bg-surface p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">Select {activeMeta.label}</h2>
                {selection[activeSlot] && (
                  <button
                    onClick={() => setSelection((prev) => ({ ...prev, [activeSlot]: undefined }))}
                    className="font-mono text-xs text-muted hover:text-red-400"
                  >
                    Remove selection
                  </button>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {slotProducts.map((p) => {
                  const chosen = selection[activeSlot]?.slug === p.slug;
                  // Inline quick compatibility hint
                  let warn: string | null = null;
                  if (activeSlot === "motherboard" && selection.cpu?.specs.socket && p.specs.socket !== selection.cpu.specs.socket) {
                    warn = `Requires ${selection.cpu.specs.socket} (this is ${p.specs.socket})`;
                  }
                  if (activeSlot === "cpu" && selection.motherboard?.specs.socket && p.specs.socket !== selection.motherboard.specs.socket) {
                    warn = `Needs ${selection.motherboard.specs.socket} board`;
                  }
                  if (activeSlot === "ram" && selection.motherboard?.specs.ramType && p.specs.ramType !== selection.motherboard.specs.ramType) {
                    warn = `Board needs ${selection.motherboard.specs.ramType}`;
                  }
                  return (
                    <button
                      key={p.id}
                      onClick={() => pickPart(p)}
                      disabled={p.stock <= 0}
                      className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition disabled:opacity-40 ${
                        chosen
                          ? "border-lime bg-lime/10"
                          : warn
                          ? "border-red-500/40 bg-bg/50 hover:border-red-400"
                          : "border-line bg-bg/70 hover:border-lime"
                      }`}
                    >
                      <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-raised p-2">
                        <HardwareArt kind={p.category} className="h-10 w-10" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[10px] uppercase text-lime">{p.brand}</p>
                        <p className="truncate text-sm font-semibold">{p.name}</p>
                        <p className="font-mono text-[11px] text-muted">{p.highlights[0]}</p>
                        {warn && <p className="mt-1 font-mono text-[10px] text-red-400">{warn}</p>}
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-sm font-bold text-lime">{formatPKR(p.price)}</p>
                        {chosen && (
                          <span className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] text-lime">
                            <Check size={11} /> Picked
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Power meter, Compatibility, Summary */}
          <aside className="h-fit space-y-5 lg:sticky lg:top-24">
            <div className="glow-card p-5">
              <p className="font-mono text-xs uppercase tracking-widest text-lime">Power & Compatibility</p>
              <div className="mt-4">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="inline-flex items-center gap-1 text-muted">
                    <Zap size={14} className="text-lime" aria-hidden="true" /> Estimated Load
                  </span>
                  <span className="font-bold text-fg">
                    {compat.estimatedWattage}W {compat.psuWattage > 0 ? `/ ${compat.psuWattage}W` : ""}
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      powerPercent > 90 ? "bg-red-500" : "bg-lime shadow-[0_0_10px_#7c5cff]"
                    }`}
                    style={{ width: `${compat.psuWattage > 0 ? powerPercent : Math.min(100, compat.estimatedWattage / 8)}%` }}
                  />
                </div>
                {compat.recommendedPsuWatts > 0 && (
                  <p className="mt-1.5 font-mono text-[11px] text-muted">
                    Recommended PSU: {compat.recommendedPsuWatts}W+
                  </p>
                )}
              </div>

              <div className="mt-4 space-y-2">
                {compat.issues.length === 0 ? (
                  <p className="flex items-center gap-2 rounded-xl border border-lime/30 bg-lime/10 p-3 text-xs text-lime">
                    <CheckCircle2 size={15} className="shrink-0" /> No compatibility issues detected.
                  </p>
                ) : (
                  compat.issues.map((issue) => (
                    <p
                      key={issue.code}
                      className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
                        issue.severity === "error"
                          ? "border-red-500/40 bg-red-500/10 text-red-300"
                          : "border-amber-400/40 bg-amber-400/10 text-amber-200"
                      }`}
                    >
                      <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                      {issue.message}
                    </p>
                  ))
                )}
              </div>
            </div>

            <div className="glow-card p-5">
              <p className="text-xs text-muted">Build Total (Assembly + 24h Stress Test Included)</p>
              <p className="mt-1 font-mono text-3xl font-bold text-lime">{formatPKR(total)}</p>
              <p className="font-mono text-xs text-muted">{total > 0 ? `${formatLac(total)} · Quote valid 3 days` : "Pick parts to calculate"}</p>

              <button
                onClick={handleOrderBuild}
                disabled={selectedCount === 0 || !compat.compatible}
                className="btn-lime mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ShoppingCart size={18} aria-hidden="true" /> Order Custom Build
              </button>
              <a
                href={whatsappLink(whatsappText)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-line text-sm font-semibold hover:border-lime hover:text-lime"
              >
                <MessageCircle size={16} className="text-lime" aria-hidden="true" /> Send Quote on WhatsApp
              </a>
            </div>
          </aside>
        </div>
      </div>
    </PageShell>
  );
}
