import type { CategorySlug } from "@naveed/shared";

const L = "var(--scene-stroke)";
const BG = "var(--scene-panel)";
const CARD = "var(--scene-card)";
const BLADE = "var(--scene-fan-blade)";

export function HardwareArt({
  kind,
  className = "h-full w-full",
}: {
  kind: CategorySlug | "build";
  className?: string;
}) {
  switch (kind) {
    case "graphics-cards":
      return (
        <svg viewBox="0 0 240 140" className={`hw-art ${className}`} fill="none" aria-hidden="true">
          <rect x="20" y="30" width="200" height="72" rx="10" fill={BG} stroke={L} strokeWidth="2" />
          <path d="M36 102 V114 H136 V102" stroke={L} strokeOpacity="0.65" strokeWidth="2" />
          <path d="M40 42 H200" stroke={L} strokeWidth="2.5" strokeLinecap="round" />
          {[75, 130, 185].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="70" r="22" fill={CARD} stroke={L} strokeWidth="1.5" strokeOpacity="0.85" />
              <g className="spin" style={{ ["--s" as string]: "2.4s" }}>
                <circle cx={cx} cy="70" r="19" stroke="none" />
                {Array.from({ length: 7 }).map((_, i) => (
                  <path
                    key={i}
                    d={`M${cx} 70 q4 -10 15 -7 q-7 2 -15 7z`}
                    fill={BLADE}
                    transform={`rotate(${Math.round((360 / 7) * i)} ${cx} 70)`}
                  />
                ))}
                <circle cx={cx} cy="70" r="5" fill={BG} stroke={L} strokeWidth="1.2" />
              </g>
            </g>
          ))}
        </svg>
      );
    case "processors":
      return (
        <svg viewBox="0 0 160 160" className={`hw-art ${className}`} fill="none" aria-hidden="true">
          {[40, 56, 72, 88, 104, 120].map((p) => (
            <path key={p} d={`M${p} 18 V30 M${p} 130 V142 M18 ${p} H30 M130 ${p} H142`} stroke={L} strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
          ))}
          <rect x="30" y="30" width="100" height="100" rx="12" fill={BG} stroke={L} strokeWidth="2" />
          <rect x="44" y="44" width="72" height="72" rx="6" stroke={L} strokeOpacity="0.35" strokeDasharray="4 4" />
          <rect x="56" y="56" width="48" height="48" rx="6" fill={L} fillOpacity="0.2" stroke={L} strokeWidth="2" />
          <text x="80" y="85" textAnchor="middle" fontFamily="var(--font-geist-mono)" fontSize="13" fontWeight="700" fill={L}>CPU</text>
        </svg>
      );
    case "motherboards":
      return (
        <svg viewBox="0 0 180 160" className={`hw-art ${className}`} fill="none" aria-hidden="true">
          <rect x="24" y="14" width="132" height="132" rx="10" fill={BG} stroke={L} strokeWidth="2" />
          <rect x="38" y="32" width="46" height="46" rx="5" stroke={L} strokeWidth="1.8" />
          <rect x="48" y="42" width="26" height="26" rx="3" fill={L} fillOpacity="0.2" />
          {[104, 114, 124, 134].map((x) => (
            <rect key={x} x={x} y="30" width="5" height="54" rx="1" fill={L} fillOpacity="0.55" />
          ))}
          <rect x="38" y="96" width="102" height="10" rx="2" stroke={L} strokeWidth="1.8" />
          <rect x="38" y="116" width="102" height="10" rx="2" stroke={L} strokeOpacity="0.5" />
          <rect x="104" y="112" width="36" height="24" rx="4" fill={L} fillOpacity="0.25" stroke={L} strokeWidth="1.5" />
        </svg>
      );
    case "memory":
      return (
        <svg viewBox="0 0 180 140" className={`hw-art ${className}`} fill="none" aria-hidden="true">
          {[46, 94].map((x, idx) => (
            <g key={x}>
              <rect x={x} y="16" width="38" height="104" rx="4" fill={BG} stroke={L} strokeWidth="2" />
              <rect x={x + 4} y="20" width="30" height="14" rx="2" fill={idx === 0 ? "#7c5cff" : "#22d3ee"} fillOpacity="0.85" />
              {[42, 60, 78, 96].map((y) => (
                <rect key={y} x={x + 8} y={y} width="22" height="12" rx="2" fill={CARD} stroke={L} strokeOpacity="0.4" />
              ))}
              <path d={`M${x + 6} 120 H${x + 32}`} stroke={L} strokeWidth="3" strokeDasharray="3 3" />
            </g>
          ))}
        </svg>
      );
    case "storage":
      return (
        <svg viewBox="0 0 180 120" className={`hw-art ${className}`} fill="none" aria-hidden="true">
          <rect x="20" y="34" width="140" height="52" rx="6" fill={BG} stroke={L} strokeWidth="2" />
          <rect x="38" y="44" width="34" height="32" rx="4" fill={L} fillOpacity="0.2" stroke={L} strokeWidth="1.5" />
          <rect x="80" y="44" width="28" height="32" rx="3" stroke={L} strokeOpacity="0.55" />
          <rect x="114" y="44" width="28" height="32" rx="3" stroke={L} strokeOpacity="0.55" />
          <path d="M16 42 V78" stroke={L} strokeWidth="3" strokeDasharray="3 3" />
        </svg>
      );
    case "power-supplies":
      return (
        <svg viewBox="0 0 180 140" className={`hw-art ${className}`} fill="none" aria-hidden="true">
          <rect x="24" y="24" width="132" height="92" rx="10" fill={BG} stroke={L} strokeWidth="2" />
          <circle cx="72" cy="70" r="30" stroke={L} strokeWidth="1.8" />
          <circle cx="72" cy="70" r="20" stroke={L} strokeOpacity="0.4" />
          <circle cx="72" cy="70" r="8" fill={L} fillOpacity="0.4" />
          {[38, 56, 74, 92].map((y) => (
            <rect key={y} x="116" y={y} width="26" height="10" rx="2" stroke={L} strokeOpacity="0.65" />
          ))}
        </svg>
      );
    case "cases":
      return (
        <svg viewBox="0 0 160 160" className={`hw-art ${className}`} fill="none" aria-hidden="true">
          <rect x="34" y="14" width="92" height="132" rx="10" fill={BG} stroke={L} strokeWidth="2" />
          <rect x="44" y="26" width="52" height="92" rx="5" stroke={L} strokeOpacity="0.5" />
          <circle cx="70" cy="58" r="14" stroke={L} strokeWidth="1.8" />
          <rect x="50" y="84" width="40" height="10" rx="2" fill={L} fillOpacity="0.4" />
          {[36, 68, 100].map((cy) => (
            <circle key={cy} cx="110" cy={cy} r="10" stroke={L} strokeWidth="1.5" />
          ))}
        </svg>
      );
    case "coolers":
      return (
        <svg viewBox="0 0 180 140" className={`hw-art ${className}`} fill="none" aria-hidden="true">
          <rect x="18" y="20" width="96" height="44" rx="6" fill={BG} stroke={L} strokeWidth="2" />
          <circle cx="42" cy="42" r="15" stroke={L} strokeOpacity="0.8" />
          <circle cx="90" cy="42" r="15" stroke={L} strokeOpacity="0.8" />
          <path d="M114 36 C144 36, 144 92, 118 92" stroke={L} strokeWidth="2.5" strokeDasharray="5 5" />
          <circle cx="102" cy="96" r="24" fill={BG} stroke={L} strokeWidth="2" />
          <circle cx="102" cy="96" r="12" fill={L} fillOpacity="0.25" stroke={L} />
        </svg>
      );
    case "monitors":
      return (
        <svg viewBox="0 0 180 130" className={`hw-art ${className}`} fill="none" aria-hidden="true">
          <rect x="16" y="14" width="148" height="86" rx="8" fill={BG} stroke={L} strokeWidth="2" />
          <path d="M26 76 L58 46 L86 64 L118 34 L154 70" stroke={L} strokeOpacity="0.7" strokeWidth="1.8" />
          <path d="M82 100 V114 M58 116 H122" stroke={L} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "peripherals":
    case "keyboards":
    case "mice":
    case "audio":
    case "controllers":
    case "accessories":
      return (
        <svg viewBox="0 0 180 120" className={`hw-art ${className}`} fill="none" aria-hidden="true">
          <rect x="18" y="34" width="114" height="54" rx="8" fill={BG} stroke={L} strokeWidth="2" />
          {[28, 44, 60, 76, 92, 108].map((x) => (
            <rect key={x} x={x} y="44" width="10" height="8" rx="1.5" fill={L} fillOpacity="0.45" />
          ))}
          <rect x="44" y="68" width="60" height="8" rx="2" fill={L} fillOpacity="0.65" />
          <rect x="142" y="42" width="22" height="38" rx="11" fill={BG} stroke={L} strokeWidth="2" />
        </svg>
      );
    case "build":
    default:
      return (
        <svg viewBox="0 0 200 150" className={`hw-art ${className}`} fill="none" aria-hidden="true">
          <rect x="34" y="12" width="132" height="126" rx="12" fill={BG} stroke={L} strokeWidth="2" />
          <rect x="44" y="22" width="82" height="106" rx="6" stroke={L} strokeOpacity="0.4" />
          <circle cx="80" cy="54" r="16" stroke={L} strokeWidth="2" />
          <rect x="52" y="84" width="66" height="14" rx="3" fill={L} fillOpacity="0.22" stroke={L} strokeWidth="1.6" />
          {[36, 70, 104].map((cy) => (
            <g key={cy}>
              <circle cx="144" cy={cy} r="12" stroke={L} strokeWidth="1.6" />
              <circle cx="144" cy={cy} r="3" fill={L} />
            </g>
          ))}
          <path d="M44 114 H126" stroke={L} strokeWidth="2" />
        </svg>
      );
  }
}
