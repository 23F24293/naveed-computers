"use client";

import { psuWattageOf, type BuilderSelection } from "@naveed/shared";

const L = "var(--scene-stroke)";

export type BuilderSlotKey = keyof BuilderSelection;

export default function BuilderRigDiagram({
  sel,
  activeSlot,
  onSelectSlot,
}: {
  sel: BuilderSelection;
  activeSlot: BuilderSlotKey;
  onSelectSlot: (slot: BuilderSlotKey) => void;
}) {
  const active = (k: BuilderSlotKey) => Boolean(sel[k]);
  const isSel = (k: BuilderSlotKey) => activeSlot === k;
  const stroke = (k: BuilderSlotKey) => (isSel(k) ? "var(--scene-label)" : active(k) ? L : "var(--scene-dim)");
  const fill = (k: BuilderSlotKey) => (active(k) ? "color-mix(in oklab, var(--scene-stroke) 14%, var(--scene-panel))" : "var(--scene-panel)");

  return (
    <svg viewBox="0 0 560 360" className="h-auto w-full select-none" role="img" aria-label="Interactive PC Builder wiring schematic">
      <defs>
        <filter id="bNeon" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Monitor (left) */}
      <g className="cursor-pointer" onClick={() => onSelectSlot("monitor")}>
        <rect
          x="16"
          y="96"
          width="118"
          height="84"
          rx="8"
          fill={fill("monitor")}
          stroke={stroke("monitor")}
          strokeWidth={isSel("monitor") ? 2.5 : 1.6}
          filter={active("monitor") ? "url(#bNeon)" : undefined}
        />
        <rect x="24" y="104" width="102" height="62" rx="4" fill="var(--scene-screen-top)" stroke={stroke("monitor")} strokeOpacity="0.45" />
        <path d="M75 180 V204 M52 206 H98" stroke={stroke("monitor")} strokeWidth="2" strokeLinecap="round" />
        <text x="75" y="138" textAnchor="middle" fontFamily="var(--font-geist-mono)" fontSize="10" fill={active("monitor") ? "#7c5cff" : "#71717a"}>
          {sel.monitor ? "DISPLAY ON" : "MONITOR"}
        </text>
      </g>

      {/* Display cable */}
      <path
        d="M134 150 C 156 150, 158 215, 210 215"
        fill="none"
        stroke={active("monitor") && active("gpu") ? L : "var(--scene-cable-bg)"}
        strokeWidth="2"
        className={active("monitor") && active("gpu") ? "flow" : ""}
      />

      {/* PC Case shell */}
      <g className="cursor-pointer" onClick={() => onSelectSlot("pcCase")}>
        <rect
          x="164"
          y="18"
          width="378"
          height="324"
          rx="18"
          fill={active("pcCase") ? "color-mix(in oklab, var(--scene-stroke) 6%, var(--scene-bg))" : "var(--scene-bg)"}
          stroke={stroke("pcCase")}
          strokeWidth={isSel("pcCase") ? 2.5 : 1.8}
          filter={active("pcCase") ? "url(#bNeon)" : undefined}
        />
        <text x="182" y="330" fontFamily="var(--font-geist-mono)" fontSize="9" fill={active("pcCase") ? L : "#71717a"}>
          {sel.pcCase ? sel.pcCase.name.slice(0, 26) : "CLICK TO SELECT CASE"}
        </text>
      </g>

      {/* Motherboard */}
      <g className="cursor-pointer" onClick={() => onSelectSlot("motherboard")}>
        <rect
          x="184"
          y="36"
          width="244"
          height="220"
          rx="10"
          fill={fill("motherboard")}
          stroke={stroke("motherboard")}
          strokeWidth={isSel("motherboard") ? 2.4 : 1.5}
          filter={active("motherboard") ? "url(#bNeon)" : undefined}
        />
        <text x="196" y="54" fontFamily="var(--font-geist-mono)" fontSize="9" fill={active("motherboard") ? L : "#71717a"}>
          {sel.motherboard ? `${sel.motherboard.specs.socket} · ${sel.motherboard.specs.ramType}` : "MOTHERBOARD"}
        </text>
      </g>

      {/* CPU */}
      <g className="cursor-pointer" onClick={() => onSelectSlot("cpu")}>
        <rect
          x="212"
          y="74"
          width="74"
          height="74"
          rx="10"
          fill={fill("cpu")}
          stroke={stroke("cpu")}
          strokeWidth={isSel("cpu") ? 2.4 : 1.6}
          filter={active("cpu") ? "url(#bNeon)" : undefined}
        />
        <text x="249" y="114" textAnchor="middle" fontFamily="var(--font-geist-mono)" fontSize="11" fontWeight="700" fill={active("cpu") ? L : "#71717a"}>
          {sel.cpu ? String(sel.cpu.specs.socket || "CPU") : "CPU"}
        </text>
      </g>

      {/* Cooler ring over CPU */}
      <g className="cursor-pointer" onClick={() => onSelectSlot("cooler")}>
        <circle
          cx="249"
          cy="111"
          r="24"
          fill="none"
          stroke={stroke("cooler")}
          strokeWidth={isSel("cooler") ? 2.2 : 1.4}
          strokeDasharray={active("cooler") ? "none" : "4 4"}
          filter={active("cooler") ? "url(#bNeon)" : undefined}
        />
        {active("cooler") && (
          <circle cx="249" cy="111" r="18" fill="none" stroke={L} strokeWidth="2" strokeDasharray="8 6" className="spin" style={{ ["--s" as string]: "2s" }} />
        )}
        <text x="249" y="162" textAnchor="middle" fontFamily="var(--font-geist-mono)" fontSize="8.5" fill={active("cooler") ? L : "#71717a"}>
          {sel.cooler ? "COOLER ON" : "COOLER"}
        </text>
      </g>

      {/* RAM sticks */}
      <g className="cursor-pointer" onClick={() => onSelectSlot("ram")}>
        {[316, 330, 344, 358].map((x) => (
          <rect
            key={x}
            x={x}
            y="68"
            width="9"
            height="78"
            rx="2"
            fill={fill("ram")}
            stroke={stroke("ram")}
            strokeWidth={isSel("ram") ? 2 : 1.2}
            filter={active("ram") ? "url(#bNeon)" : undefined}
          />
        ))}
        <text x="342" y="162" textAnchor="middle" fontFamily="var(--font-geist-mono)" fontSize="8.5" fill={active("ram") ? L : "#71717a"}>
          {sel.ram ? String(sel.ram.specs.ramType || "RAM") : "RAM"}
        </text>
      </g>

      {/* M.2 SSD */}
      <g className="cursor-pointer" onClick={() => onSelectSlot("storage")}>
        <rect
          x="212"
          y="174"
          width="94"
          height="18"
          rx="3"
          fill={fill("storage")}
          stroke={stroke("storage")}
          strokeWidth={isSel("storage") ? 2.2 : 1.4}
          filter={active("storage") ? "url(#bNeon)" : undefined}
        />
        <text x="259" y="186" textAnchor="middle" fontFamily="var(--font-geist-mono)" fontSize="8.5" fill={active("storage") ? L : "#71717a"}>
          {sel.storage ? String(sel.storage.specs.capacity || "NVMe") : "M.2 NVMe"}
        </text>
      </g>

      {/* GPU */}
      <g className="cursor-pointer" onClick={() => onSelectSlot("gpu")}>
        <rect
          x="196"
          y="202"
          width="216"
          height="46"
          rx="8"
          fill={fill("gpu")}
          stroke={stroke("gpu")}
          strokeWidth={isSel("gpu") ? 2.5 : 1.8}
          filter={active("gpu") ? "url(#bNeon)" : undefined}
        />
        {[244, 304, 364].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="225" r="14" fill="var(--scene-bg)" stroke={stroke("gpu")} strokeWidth="1.3" />
            {active("gpu") && (
              <path
                d={`M${cx - 8} 225 H${cx + 8} M${cx} 217 V233`}
                stroke={L}
                strokeWidth="1.6"
                className="spin"
                style={{ ["--s" as string]: "0.75s" }}
              />
            )}
          </g>
        ))}
        <text x="206" y="216" fontFamily="var(--font-geist-mono)" fontSize="8.5" fill={active("gpu") ? L : "#71717a"}>
          {sel.gpu ? "GPU" : "GPU SLOT"}
        </text>
      </g>

      {/* PSU Shroud */}
      <g className="cursor-pointer" onClick={() => onSelectSlot("psu")}>
        <rect
          x="184"
          y="270"
          width="244"
          height="46"
          rx="8"
          fill={fill("psu")}
          stroke={stroke("psu")}
          strokeWidth={isSel("psu") ? 2.4 : 1.6}
          filter={active("psu") ? "url(#bNeon)" : undefined}
        />
        <text x="306" y="297" textAnchor="middle" fontFamily="var(--font-geist-mono)" fontSize="11" fontWeight="700" fill={active("psu") ? L : "#71717a"}>
          {sel.psu
            ? `PSU · ${psuWattageOf(sel.psu) ? `${psuWattageOf(sel.psu)}W ` : ""}${sel.psu.specs.efficiency || ""}`.trim()
            : "POWER SUPPLY (PSU)"}
        </text>
      </g>

      {/* Power flow cables PSU -> Board & GPU */}
      <g fill="none" strokeLinecap="round">
        <path
          d="M428 292 C 454 292, 454 225, 412 225"
          stroke={active("psu") && active("gpu") ? L : "var(--scene-cable-bg)"}
          strokeWidth="2.2"
          className={active("psu") && active("gpu") ? "flow" : ""}
        />
        <path
          d="M428 282 C 466 282, 466 110, 428 110"
          stroke={active("psu") && active("motherboard") ? L : "var(--scene-cable-bg)"}
          strokeWidth="2"
          className={active("psu") && active("motherboard") ? "flow" : ""}
        />
      </g>

      {/* Case Front Fans */}
      <g className="cursor-pointer" onClick={() => onSelectSlot("pcCase")}>
        {[78, 152, 226].map((cy) => (
          <g key={cy}>
            <circle cx="494" cy={cy} r="26" fill="var(--scene-panel)" stroke={stroke("pcCase")} strokeWidth="1.5" />
            <circle
              cx="494"
              cy={cy}
              r="18"
              fill="none"
              stroke={active("pcCase") ? L : "var(--scene-dim)"}
              strokeWidth="2"
              strokeDasharray="7 6"
              className={active("pcCase") ? "spin" : ""}
              style={{ ["--s" as string]: "1.4s" }}
            />
          </g>
        ))}
      </g>
    </svg>
  );
}
