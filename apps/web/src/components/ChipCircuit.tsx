"use client";

import { useMemo, useState } from "react";

/**
 * A component (CPU / GPU / RAM) with light pulses continuously running along
 * circuit traces into its real connectors:
 *  - CPU: pins on all four sides
 *  - GPU: PCIe gold fingers (bottom) + power connector (top)
 *  - RAM: gold contacts along the bottom edge
 * Pure SVG + CSS. Integers only, so server and browser render identical markup.
 * Hover / tap = "power up": pulses speed up, glow burns brighter.
 */

export type ChipKind = "CPU" | "GPU" | "RAM";

const SIZE = 640;
const L = "var(--scene-stroke)";

type Side = "left" | "right" | "top" | "bottom";
/** at = position along the side, edge = where the pin is (x for left/right, y for top/bottom) */
type Pin = { side: Side; at: number; edge: number };
type Trace = { d: string; dur: number; delay: number; pin: [number, number] };

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Fan-out traces: outer traces bend earlier so lines never cross. */
function buildTraces(pins: Pin[], seed: number): Trace[] {
  const r = rng(seed);
  const out: Trace[] = [];
  const sides: Side[] = ["left", "right", "top", "bottom"];
  for (const side of sides) {
    const group = pins.filter((p) => p.side === side);
    if (!group.length) continue;
    const center = Math.round(group.reduce((a, p) => a + p.at, 0) / group.length);
    const maxAbs = Math.max(...group.map((p) => Math.abs(p.at - center))) || 1;
    for (const p of group) {
      const dist = p.at - center;
      const start = Math.max(16, Math.min(SIZE - 16, Math.round(center + dist * 1.7)));
      const delta = Math.abs(start - p.at);
      const room = side === "left" ? p.edge : side === "right" ? SIZE - p.edge : side === "top" ? p.edge : SIZE - p.edge;
      let bend = Math.round(24 + ((maxAbs - Math.abs(dist)) / maxAbs) * (room * 0.35));
      bend = Math.max(12, Math.min(bend, room - delta - 14));
      let d = "";
      if (side === "left") d = `M0 ${start} H${bend} L${bend + delta} ${p.at} H${p.edge}`;
      if (side === "right") d = `M${SIZE} ${start} H${SIZE - bend} L${SIZE - bend - delta} ${p.at} H${p.edge}`;
      if (side === "top") d = `M${start} 0 V${bend} L${p.at} ${bend + delta} V${p.edge}`;
      if (side === "bottom") d = `M${start} ${SIZE} V${SIZE - bend} L${p.at} ${SIZE - bend - delta} V${p.edge}`;
      const pin: [number, number] = side === "left" || side === "right" ? [p.edge, p.at] : [p.at, p.edge];
      out.push({ d, pin, dur: Math.round((1.8 + r() * 2.6) * 10) / 10, delay: -Math.round(r() * 40) / 10 });
    }
  }
  return out;
}

/* ---------------- pin layouts ---------------- */
const CPU_PINS = [245, 280, 320, 360, 395];
const pinsFor: Record<ChipKind, Pin[]> = {
  CPU: [
    ...CPU_PINS.map((at) => ({ side: "left" as const, at, edge: 212 })),
    ...CPU_PINS.map((at) => ({ side: "right" as const, at, edge: 428 })),
    ...CPU_PINS.map((at) => ({ side: "top" as const, at, edge: 212 })),
    ...CPU_PINS.map((at) => ({ side: "bottom" as const, at, edge: 428 })),
  ],
  GPU: [
    ...[160, 190, 220, 250, 280, 310, 340, 370].map((at) => ({ side: "bottom" as const, at, edge: 410 })),
    ...[484, 500, 516, 532].map((at) => ({ side: "top" as const, at, edge: 196 })),
  ],
  RAM: [100, 140, 180, 220, 260, 300, 360, 400, 440, 480, 520, 548].map((at) => ({ side: "bottom" as const, at, edge: 372 })),
};

/* ---------------- component bodies ---------------- */
function Fan({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="var(--scene-bg)" stroke={L} strokeWidth="3" filter="url(#glow)" />
      <g className="spin" style={{ ["--s" as string]: "1.1s" }}>
        <circle cx={cx} cy={cy} r={r - 6} fill="none" stroke="none" />
        {Array.from({ length: 9 }).map((_, i) => (
          <path
            key={i}
            d={`M${cx} ${cy} q${Math.round(r * 0.25)} ${-Math.round(r * 0.6)} ${Math.round(r * 0.82)} ${-Math.round(r * 0.36)} q${-Math.round(r * 0.36)} ${Math.round(r * 0.1)} ${-Math.round(r * 0.82)} ${Math.round(r * 0.36)}z`}
            fill="var(--scene-fan-blade)"
            transform={`rotate(${i * 40} ${cx} ${cy})`}
          />
        ))}
        <circle cx={cx} cy={cy} r={Math.round(r * 0.24)} fill="var(--scene-card)" stroke={L} strokeWidth="2" />
      </g>
    </g>
  );
}

/* Desktop-CPU top view: green substrate + notched nickel heat spreader (IHS). */
const S0 = 212, S1 = 428; // substrate edges (traces land here)
const I0 = 232, I1 = 408; // heat-spreader edges
/** notch spans along each side of the IHS, depth 14 */
const NOTCHES: [number, number][] = [[262, 292], [348, 378]];
const ND = 14;
const IHS_PATH = (() => {
  const [[a1, a2], [b1, b2]] = NOTCHES;
  return [
    `M${I0} ${I0}`,
    `H${a1} V${I0 + ND} H${a2} V${I0} H${b1} V${I0 + ND} H${b2} V${I0} H${I1}`,
    `V${a1} H${I1 - ND} V${a2} H${I1} V${b1} H${I1 - ND} V${b2} H${I1} V${I1}`,
    `H${b2} V${I1 - ND} H${b1} V${I1} H${a2} V${I1 - ND} H${a1} V${I1} H${I0}`,
    `V${b2} H${I0 + ND} V${b1} H${I0} V${a2} H${I0 + ND} V${a1} H${I0} Z`,
  ].join(" ");
})();

/** tiny SMD capacitor: dark body with metal end caps */
function Cap({ x, y, v }: { x: number; y: number; v?: boolean }) {
  const w = v ? 5 : 9, h = v ? 9 : 5;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#2b2a26" />
      {v ? (
        <>
          <rect x={x} y={y} width={w} height="2" fill="#c9c3b3" />
          <rect x={x} y={y + h - 2} width={w} height="2" fill="#c9c3b3" />
        </>
      ) : (
        <>
          <rect x={x} y={y} width="2" height={h} fill="#c9c3b3" />
          <rect x={x + w - 2} y={y} width="2" height={h} fill="#c9c3b3" />
        </>
      )}
    </g>
  );
}

function DataMatrix({ x, y, n = 10, c = 3 }: { x: number; y: number; n?: number; c?: number }) {
  const r = rng(77);
  const cells: [number, number][] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const border = i === 0 || j === n - 1 || (j === 0 && i % 2 === 0) || (i === n - 1 && j % 2 === 1);
      if (border || r() > 0.55) cells.push([i, j]);
    }
  return (
    <g fill="#5b6170" opacity="0.85">
      {cells.map(([i, j]) => (
        <rect key={`${i}-${j}`} x={x + j * c} y={y + i * c} width={c} height={c} />
      ))}
    </g>
  );
}

function CpuBody({ hot }: { hot: boolean }) {
  // capacitors sitting in each notch of the heat spreader
  const caps: { x: number; y: number; v?: boolean }[] = [];
  for (const [s, e] of NOTCHES) {
    const m = Math.round((s + e) / 2);
    caps.push({ x: m - 11, y: I0 + 3 }, { x: m + 2, y: I0 + 3 }); // top
    caps.push({ x: m - 11, y: I1 - 8 }, { x: m + 2, y: I1 - 8 }); // bottom
    caps.push({ x: I0 + 3, y: m - 11, v: true }, { x: I0 + 3, y: m + 2, v: true }); // left
    caps.push({ x: I1 - 8, y: m - 11, v: true }, { x: I1 - 8, y: m + 2, v: true }); // right
  }
  const etch = "#4a4f5c";

  return (
    <g>
      {/* glow leaking from under the package */}
      <rect x={S0 - 6} y={S0 - 6} width={S1 - S0 + 12} height={S1 - S0 + 12} rx="6" fill="#7c5cff" opacity={hot ? 0.55 : 0.28} filter="url(#soft)" className="animate-pulse" />

      {/* substrate (PCB) */}
      <rect x={S0} y={S0} width={S1 - S0} height={S1 - S0} rx="4" fill="url(#substrate)" stroke="#0a2a1c" strokeWidth="1.5" />
      {/* fine routing on the substrate edge */}
      <rect x={S0 + 5} y={S0 + 5} width={S1 - S0 - 10} height={S1 - S0 - 10} rx="2" fill="none" stroke="#2f7a52" strokeOpacity="0.45" strokeWidth="0.8" />
      {/* gold pin-1 triangle on the substrate */}
      <path d={`M${S0 + 6} ${S1 - 6} V${S1 - 20} L${S0 + 20} ${S1 - 6} Z`} fill="#d9a92b" />
      {caps.map((c, i) => (
        <Cap key={i} {...c} />
      ))}

      {/* heat spreader */}
      <path d={IHS_PATH} fill="#00000055" transform="translate(2 3)" />
      <path d={IHS_PATH} fill="url(#ihsMetal)" stroke="#8d939e" strokeWidth="1" />
      <path d={IHS_PATH} fill="url(#ihsBrush)" opacity="0.5" />
      {/* bevel highlight */}
      <path d={IHS_PATH} fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1" transform="translate(0.6 0.6)" />

      {/* moving specular sheen across the metal */}
      <g clipPath="url(#ihsClip)">
        <g transform="rotate(20 320 320)">
          <rect x="150" y="160" width="60" height="320" fill="url(#sheen)" className="ihs-sheen" />
        </g>
      </g>

      {/* laser-etched markings */}
      <g fill={etch}>
        <text x="320" y="276" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="800" fontSize="12" letterSpacing="4">RYZEN 5</text>
        <text x="320" y="306" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="700" fontSize="30">5600</text>
        <text x="320" y="320" textAnchor="middle" fontFamily="var(--font-geist-mono)" fontWeight="600" fontSize="8.5" letterSpacing="1">6-CORE · 12-THREAD</text>
        <text x="320" y="332" textAnchor="middle" fontFamily="var(--font-geist-mono)" fontWeight="600" fontSize="8.5" letterSpacing="1">4.4 GHZ BOOST · 65W</text>
        <text x="258" y="358" fontFamily="var(--font-geist-mono)" fontSize="8" letterSpacing="0.5">9HA2361M00185</text>
        <text x="258" y="370" fontFamily="var(--font-geist-mono)" fontSize="8" letterSpacing="0.5">SOCKET AM4</text>
        <text x="258" y="382" fontFamily="var(--font-geist-mono)" fontSize="7" letterSpacing="0.5">DIFFUSED IN TAIWAN</text>
      </g>
      <DataMatrix x={352} y={350} />
      {/* pin-1 triangle on the lid */}
      <path d={`M${I0 + 7} ${I1 - 7} V${I1 - 19} L${I0 + 19} ${I1 - 7} Z`} fill="#b98c1f" opacity="0.9" />

      {/* status LED that lights when "powered" */}
      <circle cx={S1 - 12} cy={S0 + 12} r="3" fill={hot ? "#22d3ee" : "#1d4d3a"} filter={hot ? "url(#glow)" : undefined} />
    </g>
  );
}

function GpuBody() {
  return (
    <g>
      {/* IO bracket */}
      <rect x="50" y="204" width="20" height="196" rx="3" fill="#1b1d1b" stroke="#3a3a3f" strokeWidth="2" />
      {[236, 268, 300].map((y) => (
        <rect key={y} x="55" y={y} width="10" height="18" rx="2" fill="#0a0a0a" stroke="#3a3a3f" />
      ))}
      {/* power connector */}
      <rect x="474" y="196" width="68" height="22" rx="4" fill="#141614" stroke="#3a3a3f" strokeWidth="2" />
      {[484, 500, 516, 532].map((x) => (
        <rect key={x} x={x - 4} y="200" width="8" height="10" rx="1.5" fill={L} opacity="0.75" />
      ))}
      {/* shroud */}
      <rect x="70" y="216" width="500" height="178" rx="20" fill="url(#chipFace)" stroke="#3a3a3f" strokeWidth="2" />
      <path d="M96 236 H544" stroke={L} strokeWidth="4" strokeLinecap="round" filter="url(#glow)" className="ram-rgb" />
      <path d="M96 236 H544" stroke="url(#rgbBar)" strokeWidth="4" strokeLinecap="round" pathLength={1000} className="rgb-run" />
      <Fan cx={205} cy={310} r={64} />
      <Fan cx={435} cy={310} r={64} />
      <text x="320" y="318" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="800" fontSize="20" fill={L} filter="url(#glow)">
        GPU
      </text>
      {/* PCIe gold fingers */}
      <rect x="146" y="394" width="238" height="16" rx="2" fill="#141614" stroke="#3a3a3f" />
      {Array.from({ length: 22 }).map((_, i) => (
        <rect key={i} x={150 + i * 10.6} y="397" width="6" height="11" rx="1" fill={L} opacity="0.55" />
      ))}
    </g>
  );
}

function RamBody() {
  const chips = Array.from({ length: 8 }).map((_, i) => 96 + i * 56);
  return (
    <g>
      {/* PCB */}
      <path d="M70 230 H570 V372 H340 V360 H324 V372 H70 Z" fill="#0f130d" stroke="#3a3a3f" strokeWidth="2" strokeLinejoin="round" />
      {/* RGB light bar */}
      <rect x="82" y="214" width="476" height="22" rx="8" fill="#0c0e0c" stroke="#3a3a3f" strokeWidth="2" />
      <rect x="90" y="219" width="460" height="12" rx="6" fill={L} filter="url(#glow)" className="ram-rgb" />
      <rect x="90" y="219" width="460" height="12" rx="6" fill="none" stroke="#22d3ee" strokeWidth="3" pathLength={1000} className="rgb-run" />
      {/* heat spreader */}
      <rect x="82" y="238" width="476" height="96" rx="8" fill="url(#chipFace)" stroke="#3a3a3f" strokeWidth="2" />
      {/* memory chips light up as data writes across them */}
      {chips.map((x, i) => (
        <rect key={x} x={x} y="258" width="44" height="40" rx="4" className="key" style={{ ["--d" as string]: `${(i * 0.16).toFixed(2)}s` }} />
      ))}
      <text x="320" y="322" textAnchor="middle" fontFamily="var(--font-geist-mono)" fontWeight="700" fontSize="14" letterSpacing="4" fill={L} opacity="0.8">
        DDR5 · 6000 MT/s
      </text>
      {/* gold contacts */}
      {Array.from({ length: 46 }).map((_, i) => {
        const x = 80 + i * 10.4;
        if (x > 318 && x < 344) return null;
        return <rect key={i} x={Math.round(x)} y="350" width="6" height="20" rx="1" fill={L} opacity="0.55" />;
      })}
    </g>
  );
}

export default function ChipCircuit({ kind = "CPU" }: { kind?: ChipKind }) {
  const traces = useMemo(() => buildTraces(pinsFor[kind], kind === "CPU" ? 11 : kind === "GPU" ? 23 : 37), [kind]);
  const [hot, setHot] = useState(false);
  const label = kind === "CPU" ? "processor" : kind === "GPU" ? "graphics card" : "memory stick";

  return (
    <div
      className={`hw-art chip-enter relative aspect-square w-full max-w-[560px] ${hot ? "chip-hot" : ""}`}
      onPointerEnter={() => setHot(true)}
      onPointerLeave={() => setHot(false)}
    >
      <div
        className={`ambient-lime-blur absolute inset-[24%] rounded-full bg-lime/25 blur-3xl transition-opacity duration-500 animate-breathe ${hot ? "opacity-100" : "opacity-60"}`}
        aria-hidden="true"
      />
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="relative h-full w-full" role="img" aria-label={`A ${label} with power flowing into it through circuit traces`}>
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="chipFace" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--scene-chip-top)" />
            <stop offset="1" stopColor="var(--scene-chip-bot)" />
          </linearGradient>
          <radialGradient id="coreGlow">
            <stop offset="0" stopColor="#fda4af" />
            <stop offset="0.45" stopColor="#7c5cff" />
            <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
          </radialGradient>
          <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <linearGradient id="substrate" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1d5a3c" />
            <stop offset="0.5" stopColor="#134a30" />
            <stop offset="1" stopColor="#0c3a25" />
          </linearGradient>
          <linearGradient id="ihsMetal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f1f3f6" />
            <stop offset="0.3" stopColor="#c9ced6" />
            <stop offset="0.55" stopColor="#e4e7ec" />
            <stop offset="0.8" stopColor="#aab0ba" />
            <stop offset="1" stopColor="#d3d7de" />
          </linearGradient>
          <pattern id="ihsBrush" width="4" height="4" patternUnits="userSpaceOnUse">
            <rect width="4" height="1" fill="#ffffff" opacity="0.35" />
            <rect y="2" width="4" height="1" fill="#6b7280" opacity="0.12" />
          </pattern>
          <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.75" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <clipPath id="ihsClip">
            <path d={IHS_PATH} />
          </clipPath>
          <linearGradient id="rgbBar" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#7c5cff" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
        </defs>

        {/* dim base traces */}
        <g fill="none" stroke={L} strokeOpacity="0.18" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {traces.map((t, i) => (
            <path key={i} d={t.d} />
          ))}
        </g>

        {/* moving light pulses */}
        <g fill="none" stroke="var(--scene-pulse)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" filter="url(#glow)">
          {traces.map((t, i) => (
            <path
              key={i}
              d={t.d}
              pathLength={1000}
              className="trace-pulse"
              style={{ ["--dur" as string]: `${t.dur}s`, ["--delay" as string]: `${t.delay}s` }}
            />
          ))}
        </g>

        {/* trace end pads */}
        {traces.map((t, i) => (
          <circle key={i} cx={t.pin[0]} cy={t.pin[1]} r="3.5" fill={L} className="animate-pulse" style={{ animationDelay: `${(i % 5) * 0.2}s` }} />
        ))}

        {kind === "CPU" && <CpuBody hot={hot} />}
        {kind === "GPU" && <GpuBody />}
        {kind === "RAM" && <RamBody />}
      </svg>
    </div>
  );
}
