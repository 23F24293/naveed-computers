import Link from "next/link";
import { categories } from "@/data/mock";
import { formatPKR } from "@/lib/format";
import { SectionHeading } from "./ui";

/**
 * Categories laid out as components on a motherboard.
 * Power runs from the chipset along traces into every slot; hover a slot to power it up.
 * Desktop: board layout with SVG traces. Mobile: stacked slots on a glowing bus line.
 */

type Slug = (typeof categories)[number]["slug"];

/* ---------- line-art for each component (stroke = currentColor) ---------- */
function Art({ slug }: { slug: Slug }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  switch (slug) {
    case "monitors":
      return (
        <svg viewBox="0 0 120 84" className="h-full w-full" aria-hidden="true" {...common}>
          <rect x="8" y="6" width="104" height="60" rx="5" />
          <rect x="14" y="12" width="92" height="48" rx="2" strokeOpacity="0.5" />
          <path d="M14 48 L36 32 L52 42 L74 22 L106 44" strokeOpacity="0.8" />
          <path d="M52 66 V76 M38 78 H82" />
        </svg>
      );
    case "cases":
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true" {...common}>
          <circle cx="50" cy="50" r="42" />
          <circle cx="50" cy="50" r="36" strokeOpacity="0.4" />
          <g className="spin mb-fan" style={{ ["--s" as string]: "2.4s" }}>
            <circle cx="50" cy="50" r="33" stroke="none" />
            {Array.from({ length: 7 }).map((_, i) => (
              <path key={i} d="M50 50 q8 -18 26 -11 q-12 3 -26 11z" fill="currentColor" fillOpacity="0.35" transform={`rotate(${Math.round((360 / 7) * i)} 50 50)`} />
            ))}
            <circle cx="50" cy="50" r="7" fill="var(--scene-bg)" />
          </g>
        </svg>
      );
    case "processors":
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true" {...common}>
          {[22, 34, 46, 58, 70].map((p) => (
            <g key={p} strokeOpacity="0.7">
              <path d={`M${p + 4} 8 V18 M${p + 4} 82 V92 M8 ${p + 4} H18 M82 ${p + 4} H92`} />
            </g>
          ))}
          <rect x="18" y="18" width="64" height="64" rx="6" />
          <rect x="32" y="32" width="36" height="36" rx="3" fill="currentColor" fillOpacity="0.18" />
          <path d="M38 50 H62 M50 38 V62" strokeOpacity="0.6" />
        </svg>
      );
    case "memory":
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true" {...common}>
          {[16, 36, 56, 76].map((x, i) => (
            <g key={x}>
              <rect x={x} y="10" width="10" height="80" rx="2" />
              <rect x={x} y="10" width="10" height="14" rx="2" fill="currentColor" fillOpacity={i % 2 ? 0.6 : 0.3} />
              <path d={`M${x + 5} 30 V84`} strokeOpacity="0.35" strokeDasharray="4 4" />
            </g>
          ))}
        </svg>
      );
    case "storage":
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true" {...common}>
          <rect x="34" y="6" width="32" height="88" rx="3" />
          <rect x="40" y="16" width="20" height="22" rx="2" fill="currentColor" fillOpacity="0.2" />
          <rect x="40" y="44" width="20" height="16" rx="2" />
          <rect x="40" y="66" width="20" height="12" rx="2" />
          <path d="M40 88 H60" strokeDasharray="2 3" />
          <circle cx="50" cy="10" r="2.5" />
        </svg>
      );
    case "graphics-cards":
      return (
        <svg viewBox="0 0 400 90" className="h-full w-full" aria-hidden="true" {...common}>
          <rect x="6" y="10" width="388" height="64" rx="10" />
          <path d="M24 74 V84 H200 V74" strokeOpacity="0.7" />
          {[90, 200, 310].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="42" r="26" />
              <g className="spin mb-fan" style={{ ["--s" as string]: "2s" }}>
                <circle cx={cx} cy="42" r="23" stroke="none" />
                {Array.from({ length: 7 }).map((_, i) => (
                  <path key={i} d={`M${cx} 42 q5 -12 18 -8 q-8 2 -18 8z`} fill="currentColor" fillOpacity="0.35" transform={`rotate(${Math.round((360 / 7) * i)} ${cx} 42)`} />
                ))}
              </g>
            </g>
          ))}
          <path d="M12 78 H388" strokeWidth="2.5" />
        </svg>
      );
  }
}

/* ---------- board geometry (viewBox 1200 × 620) ---------- */
const slots: Record<Slug, { x: number; y: number; w: number; h: number; label: string }> = {
  monitors: { x: 30, y: 40, w: 200, h: 250, label: "DISPLAY I/O" },
  cases: { x: 260, y: 40, w: 190, h: 250, label: "SYS_FAN" },
  processors: { x: 480, y: 40, w: 240, h: 250, label: "CPU SOCKET" },
  memory: { x: 750, y: 40, w: 190, h: 250, label: "DIMM A1–B2" },
  storage: { x: 970, y: 40, w: 200, h: 250, label: "M.2 NVME" },
  "graphics-cards": { x: 30, y: 400, w: 1140, h: 180, label: "PCIE ×16" },
};

const traces = [
  "M565 340 H150 L130 320 V290",
  "M565 350 H375 L355 330 V290",
  "M600 328 V290",
  "M635 350 H825 L845 330 V290",
  "M635 340 H1050 L1070 320 V290",
  "M600 362 V400",
  "M565 356 H300 L280 376 V400",
  "M635 356 H900 L920 376 V400",
];

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

function SlotTile({ c, compact = false }: { c: (typeof categories)[number]; compact?: boolean }) {
  const s = slots[c.slug];
  const wide = c.slug === "graphics-cards";
  return (
    <Link
      href={`/shop/${c.slug}`}
      className={`mb-slot group flex h-full rounded-2xl border border-line bg-surface/95 p-4 text-fg transition-all duration-300 hover:border-lime hover:bg-lime/[0.06] hover:shadow-[0_0_32px_rgb(124_92_255/0.16)] ${
        wide && !compact ? "flex-row items-center gap-8 px-8" : compact ? "flex-row items-center gap-4" : "flex-col"
      }`}
    >
      <span className="mb-art grid shrink-0 place-items-center text-lime opacity-75 transition-all duration-300 group-hover:opacity-100">
        <span className={compact ? (wide ? "block h-12 w-28" : "block h-14 w-14") : wide ? "block h-28 w-[420px] max-w-[48vw]" : "block h-28 w-28"}>
          <Art slug={c.slug} />
        </span>
      </span>
      <span className={`flex min-w-0 flex-col ${!compact && !wide ? "mt-auto" : ""}`}>
        <span className="font-mono text-[10px] tracking-[0.2em] text-muted">{s.label}</span>
        <span className="mt-1 font-display text-lg font-semibold leading-tight transition group-hover:text-lime">{c.name}</span>
        <span className="mt-1 font-mono text-xs text-muted">
          {c.count} items · from {formatPKR(c.from)}
        </span>
      </span>
    </Link>
  );
}

export default function MotherboardCategories() {
  return (
    <section className="py-24" aria-labelledby="board-heading">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHeading kicker="Components" title={<span id="board-heading">Every slot, stocked.</span>}>
          Pick a part straight off the board — processors, graphics, memory, storage and more.
        </SectionHeading>

        {/* ---------- Desktop: motherboard ---------- */}
        <div className="relative hidden aspect-[1200/620] rounded-[28px] border border-line bg-[var(--scene-panel)] shadow-sm lg:block">
          <div className="absolute inset-0 rounded-[28px] circuit-bg opacity-70" aria-hidden="true" />
          <svg viewBox="0 0 1200 620" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <filter id="mbGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.5" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {/* mounting holes */}
            {[[24, 24], [1176, 24], [24, 596], [1176, 596], [600, 610]].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="7" fill="var(--scene-bg)" stroke="var(--scene-stroke)" strokeOpacity="0.35" />
            ))}
            <g fill="none" stroke="var(--scene-stroke)" strokeOpacity="0.24" strokeWidth="2" strokeLinejoin="round">
              {traces.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
            <g fill="none" stroke="var(--scene-pulse)" strokeWidth="3" strokeLinecap="round" filter="url(#mbGlow)">
              {traces.map((d, i) => (
                <path
                  key={d}
                  d={d}
                  pathLength={1000}
                  className="trace-pulse"
                  style={{ ["--dur" as string]: `${1.6 + (i % 3) * 0.5}s`, ["--delay" as string]: `${-i * 0.37}s` }}
                />
              ))}
            </g>
            {/* chipset */}
            <rect x="565" y="328" width="70" height="34" rx="5" fill="var(--scene-card)" stroke="var(--scene-stroke)" strokeWidth="1.5" />
            <rect x="585" y="337" width="30" height="16" rx="2" fill="var(--scene-stroke)" filter="url(#mbGlow)" className="animate-pulse" />
            <text x="600" y="380" textAnchor="middle" fontFamily="var(--font-geist-mono)" fontSize="9" fill="var(--scene-muted)" letterSpacing="2">CHIPSET</text>
            <text x="1170" y="380" textAnchor="end" fontFamily="var(--font-geist-mono)" fontSize="10" fill="var(--scene-stroke)" fillOpacity="0.6" letterSpacing="3">NAVEED NC-Z1 · REV 1.0</text>
          </svg>

          {categories.map((c) => {
            const s = slots[c.slug];
            return (
              <div key={c.slug} className="absolute" style={{ left: pct(s.x, 1200), top: pct(s.y, 620), width: pct(s.w, 1200), height: pct(s.h, 620) }}>
                <SlotTile c={c} />
              </div>
            );
          })}
        </div>

        {/* ---------- Mobile / tablet: slots on a glowing bus ---------- */}
        <div className="relative pl-6 lg:hidden">
          <span className="mb-bus" aria-hidden="true" />
          <ul className="grid gap-3 sm:grid-cols-2">
            {categories.map((c) => (
              <li key={c.slug} className="relative">
                <span className="absolute -left-6 top-1/2 h-px w-6 bg-lime/40" aria-hidden="true" />
                <SlotTile c={c} compact />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
