"use client";

import { useEffect, useState } from "react";

const L = "var(--scene-stroke)";
const DIM = "var(--scene-dim)";

function Fan({ cx, cy, r, speed = 1.1, delay = 1.9 }: { cx: number; cy: number; r: number; speed?: number; delay?: number }) {
  const blades = 7;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="var(--scene-card)" stroke={DIM} strokeWidth="1.5" pathLength={1} className="draw" />
      <g className="power-on" style={{ ["--d" as string]: `${delay}s` }}>
        <circle cx={cx} cy={cy} r={r - 1.5} fill="none" stroke={L} strokeWidth="2.5" filter="url(#neon)" />
        <g className="spin" style={{ ["--s" as string]: `${speed}s` }}>
          <circle cx={cx} cy={cy} r={r - 4} fill="none" stroke="none" />
          {Array.from({ length: blades }).map((_, i) => (
            <path
              key={i}
              d={`M${cx} ${cy} q${Math.round(r * 0.25)} ${-Math.round(r * 0.55)} ${Math.round(r * 0.8)} ${-Math.round(r * 0.35)} q${-Math.round(r * 0.35)} ${Math.round(r * 0.1)} ${-Math.round(r * 0.8)} ${Math.round(r * 0.35)}z`}
              fill="var(--scene-fan-blade)"
              transform={`rotate(${Math.round((360 / blades) * i)} ${cx} ${cy})`}
            />
          ))}
          <circle cx={cx} cy={cy} r={Math.max(3, Math.round(r * 0.22))} fill="var(--scene-bg)" stroke={L} strokeWidth="1.5" />
        </g>
      </g>
    </g>
  );
}

function useFps() {
  const [fps, setFps] = useState(240);
  useEffect(() => {
    const id = setInterval(() => setFps(236 + Math.floor(Math.random() * 11)), 450);
    return () => clearInterval(id);
  }, []);
  return fps;
}

export default function HeroScene() {
  const fps = useFps();

  const keys: { x: number; y: number; w: number; d: number }[] = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 14; col++) {
      keys.push({ x: 154 + col * 17 + row * 3, y: 466 + row * 7, w: 13, d: col * 0.12 + row * 0.2 });
    }
  }

  return (
    <svg viewBox="0 0 820 560" className="h-auto w-full" role="img" aria-label="Glowing gaming setup: PC with spinning fans, monitor showing 240 FPS, RGB keyboard">
      <defs>
        <filter id="neon" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="40" />
        </filter>
        <linearGradient id="rgbEdge" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--scene-stroke)" />
          <stop offset="0.5" stopColor="#7c5cff" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
        <linearGradient id="screenSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--scene-screen-top)" />
          <stop offset="0.7" stopColor="var(--scene-screen-mid)" />
          <stop offset="1" stopColor="var(--scene-screen-bot)" />
        </linearGradient>
        <linearGradient id="scanGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7c5cff" stopOpacity="0" />
          <stop offset="1" stopColor="#7c5cff" stopOpacity="0.16" />
        </linearGradient>
        <clipPath id="screenClip">
          <rect x="72" y="132" width="376" height="216" rx="6" />
        </clipPath>
      </defs>

      {/* ambient glows */}
      <ellipse cx="640" cy="270" rx="170" ry="190" fill="#7c5cff" opacity="0.12" filter="url(#soft)" className="power-on" style={{ ["--d" as string]: "1.8s" }} />
      <ellipse cx="260" cy="250" rx="200" ry="130" fill="#22d3ee" opacity="0.1" filter="url(#soft)" className="power-on" style={{ ["--d" as string]: "2.1s" }} />

      {/* DESK */}
      <path d="M50 440 H770 L810 500 H10 Z" fill="var(--scene-panel)" stroke={DIM} strokeWidth="1.5" pathLength={1} className="draw" />
      <path d="M10 500 H810 V514 H10 Z" fill="var(--scene-card)" stroke={DIM} strokeWidth="1.5" pathLength={1} className="draw" />
      <path d="M10 500 H810" stroke={L} strokeWidth="2" filter="url(#neon)" className="power-on" style={{ ["--d" as string]: "2.4s" }} />

      {/* CABLES */}
      <g fill="none" strokeLinecap="round">
        <path d="M512 410 C 488 410, 478 380, 462 330" stroke="var(--scene-cable-bg)" strokeWidth="5" />
        <path d="M512 410 C 488 410, 478 380, 462 330" stroke={L} strokeWidth="2" className="flow power-on" filter="url(#neon)" style={{ ["--d" as string]: "2.2s" }} />
        <path d="M392 462 C 430 446, 470 450, 512 428" stroke="var(--scene-cable-bg)" strokeWidth="4" />
        <path d="M392 462 C 430 446, 470 450, 512 428" stroke={L} strokeWidth="1.6" className="flow power-on" filter="url(#neon)" style={{ ["--d" as string]: "2.3s" }} />
      </g>

      {/* MONITOR */}
      <rect x="244" y="360" width="32" height="84" fill="var(--scene-card)" stroke={DIM} strokeWidth="1.5" pathLength={1} className="draw" />
      <path d="M190 446 H330 L320 434 H200 Z" fill="var(--scene-card)" stroke={DIM} strokeWidth="1.5" pathLength={1} className="draw" />
      <rect x="60" y="120" width="400" height="240" rx="12" fill="var(--scene-bg)" stroke={L} strokeWidth="2" pathLength={1} className="draw" />
      <g clipPath="url(#screenClip)" className="power-on" style={{ ["--d" as string]: "1.7s" }}>
        <rect x="72" y="132" width="376" height="216" fill="url(#screenSky)" />
        <circle cx="330" cy="232" r="34" fill="#22d3ee" opacity="0.22" />
        <circle cx="330" cy="232" r="22" fill="#7c5cff" opacity="0.35" filter="url(#neon)" />
        <path d="M72 300 L130 246 L176 280 L236 214 L300 286 L352 252 L402 290 L448 262 V348 H72 Z" fill="#0d0f22" stroke="#7c5cff" strokeWidth="1.6" strokeOpacity="0.85" />
        <path d="M72 326 L150 296 L230 318 L320 292 L448 320" fill="none" stroke="#22d3ee" strokeOpacity="0.45" strokeWidth="1" />
        <g stroke="#7c5cff" strokeWidth="2" filter="url(#neon)">
          <path d="M260 226 V236 M260 244 V254 M246 240 H256 M264 240 H274" />
        </g>
        <text x="86" y="156" fontFamily="var(--font-geist-mono)" fontSize="13" fontWeight="700" fill="#a99bff">FPS {fps}</text>
        <text x="434" y="156" fontFamily="var(--font-geist-mono)" fontSize="11" textAnchor="end" fill="#a99bff" opacity="0.75">PING 12ms</text>
        <rect x="86" y="324" width="110" height="7" rx="3" fill="#2a1420" />
        <rect x="86" y="324" width="86" height="7" rx="3" fill="#7c5cff" filter="url(#neon)" />
        <rect x="364" y="320" width="70" height="14" rx="3" fill="none" stroke="#a99bff" strokeOpacity="0.6" />
        <text x="399" y="331" fontFamily="var(--font-geist-mono)" fontSize="9" textAnchor="middle" fill="#a99bff">30 / 120</text>
        <rect x="72" y="102" width="376" height="30" fill="url(#scanGrad)" className="scan" />
      </g>
      <circle cx="260" cy="352" r="2" fill={L} filter="url(#neon)" className="power-on" style={{ ["--d" as string]: "1.6s" }} />

      {/* KEYBOARD + MOUSE */}
      <path d="M140 462 H402 L414 490 H128 Z" fill="var(--scene-bg)" stroke={DIM} strokeWidth="1.5" pathLength={1} className="draw" />
      <g className="power-on" style={{ ["--d" as string]: "2.5s" }}>
        {keys.map((k, i) => (
          <rect key={i} x={k.x} y={k.y} width={k.w} height="5" rx="1.2" className="key" style={{ ["--d" as string]: `${k.d.toFixed(2)}s` }} />
        ))}
        <path d="M128 490 H414" stroke={L} strokeWidth="1.6" filter="url(#neon)" />
      </g>
      <ellipse cx="458" cy="478" rx="15" ry="9" fill="var(--scene-bg)" stroke={L} strokeWidth="1.5" pathLength={1} className="draw" />
      <path d="M458 470 V476" stroke={L} strokeWidth="1.5" className="power-on" filter="url(#neon)" style={{ ["--d" as string]: "2.5s" }} />

      {/* PC CASE */}
      <rect x="512" y="434" width="26" height="8" rx="2" fill="var(--scene-card)" />
      <rect x="738" y="434" width="26" height="8" rx="2" fill="var(--scene-card)" />
      <rect x="500" y="92" width="276" height="344" rx="14" fill="var(--scene-bg)" stroke={L} strokeWidth="2" pathLength={1} className="draw" style={{ ["--d" as string]: "0.2s" }} />
      <rect x="500" y="92" width="276" height="344" rx="14" fill="none" stroke="url(#rgbEdge)" strokeWidth="3" pathLength={1000} className="rgb-run power-on" filter="url(#neon)" style={{ ["--d" as string]: "2s" }} />
      <g stroke={DIM} strokeWidth="1.5">
        {[540, 560, 580, 600, 620, 640, 660].map((x) => (
          <path key={x} d={`M${x} 100 V108`} />
        ))}
      </g>

      {/* glass window */}
      <rect x="514" y="114" width="182" height="308" rx="8" fill="var(--scene-panel)" stroke={DIM} strokeWidth="1.5" pathLength={1} className="draw" style={{ ["--d" as string]: "0.4s" }} />
      <path d="M530 122 L560 122 L524 200 L524 150 Z" fill="var(--scene-label)" opacity="0.05" />

      {/* motherboard */}
      <rect x="528" y="126" width="154" height="206" rx="4" fill="var(--scene-card)" stroke={DIM} strokeWidth="1.2" pathLength={1} className="draw" style={{ ["--d" as string]: "0.6s" }} />
      <g fill="none" stroke={L} strokeOpacity="0.3" strokeWidth="1">
        <path d="M536 246 H560 L570 236 H600" />
        <path d="M536 256 H574 L584 246 H612" />
        <path d="M630 140 V160 L640 170 V236" />
      </g>

      {/* CPU cooler */}
      <Fan cx={590} cy={190} r={34} speed={0.9} delay={1.95} />

      {/* RAM sticks */}
      {[640, 648, 656, 664].map((x, i) => (
        <g key={x}>
          <rect x={x} y="150" width="5" height="78" rx="1" fill="var(--scene-bg)" stroke={DIM} strokeWidth="0.8" />
          <rect x={x} y="150" width="5" height="12" rx="1" fill={i % 2 ? "#22d3ee" : L} filter="url(#neon)" className="power-on ram-glow" style={{ ["--d" as string]: `${2.05 + i * 0.08}s` }} />
        </g>
      ))}

      {/* GPU */}
      <rect x="522" y="270" width="168" height="40" rx="6" fill="var(--scene-bg)" stroke={L} strokeWidth="1.6" pathLength={1} className="draw" style={{ ["--d" as string]: "0.8s" }} />
      <Fan cx={566} cy={290} r={15} speed={0.7} delay={2.0} />
      <Fan cx={606} cy={290} r={15} speed={0.7} delay={2.05} />
      <Fan cx={646} cy={290} r={15} speed={0.7} delay={2.1} />
      <path d="M526 312 H686" stroke={L} strokeWidth="2" filter="url(#neon)" className="power-on" style={{ ["--d" as string]: "2.15s" }} />

      {/* PSU shroud */}
      <rect x="514" y="360" width="182" height="62" rx="6" fill="var(--scene-bg)" stroke={DIM} strokeWidth="1.2" pathLength={1} className="draw" style={{ ["--d" as string]: "1s" }} />
      <text x="605" y="396" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="800" fontSize="15" letterSpacing="3" fill={L} className="power-on" style={{ ["--d" as string]: "2.3s" }}>
        NAVEED
      </text>
      <path d="M690 360 C 700 340, 700 300, 684 290" fill="none" stroke="var(--scene-cable-bg)" strokeWidth="5" />
      <path d="M690 360 C 700 340, 700 300, 684 290" fill="none" stroke={L} strokeWidth="1.5" className="flow power-on" style={{ ["--d" as string]: "2.2s" }} />

      {/* front panel + intake fans */}
      <rect x="706" y="114" width="56" height="308" rx="8" fill="var(--scene-panel)" stroke={DIM} strokeWidth="1.5" pathLength={1} className="draw" style={{ ["--d" as string]: "0.5s" }} />
      <Fan cx={734} cy={170} r={22} speed={1.1} delay={1.85} />
      <Fan cx={734} cy={250} r={22} speed={1.2} delay={1.9} />
      <Fan cx={734} cy={330} r={22} speed={1.0} delay={1.95} />
      <circle cx="734" cy="400" r="7" fill="none" stroke={L} strokeWidth="2" filter="url(#neon)" className="power-on" style={{ ["--d" as string]: "1.5s" }} />
      <path d="M734 395 V400" stroke={L} strokeWidth="2" className="power-on" style={{ ["--d" as string]: "1.5s" }} />
    </svg>
  );
}
