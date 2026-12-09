/**
 * Full-page circuit-board background (our own pattern, generated).
 * Traces are dim; a subset carries light pulses. A radial mask keeps the
 * centre of the screen clean so content stays readable and the glow lives at the edges.
 * Pure SVG + CSS, rendered on the server, integers only (no hydration drift).
 */

const W = 1600;
const H = 900;

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type Trace = { d: string; end: [number, number]; pulse: boolean; dur: number; delay: number };

function buildTraces(): { traces: Trace[]; buses: string[] } {
  const r = rng(20070);
  const traces: Trace[] = [];
  const step = 20;
  const snap = (v: number) => Math.round(v / step) * step;

  for (let i = 0; i < 64; i++) {
    const side = i % 4; // 0 left, 1 right, 2 top, 3 bottom
    const along = snap(40 + r() * ((side < 2 ? H : W) - 80));
    const l1 = snap(60 + r() * 220);
    const l2 = snap(20 + r() * 80);
    const l3 = snap(40 + r() * 160);
    const dir = r() > 0.5 ? 1 : -1;
    let d = "";
    let end: [number, number] = [0, 0];
    if (side === 0) {
      const x1 = l1, x2 = x1 + l2, y2 = along + dir * l2, x3 = x2 + l3;
      d = `M0 ${along} H${x1} L${x2} ${y2} H${x3}`;
      end = [x3, y2];
    } else if (side === 1) {
      const x1 = W - l1, x2 = x1 - l2, y2 = along + dir * l2, x3 = x2 - l3;
      d = `M${W} ${along} H${x1} L${x2} ${y2} H${x3}`;
      end = [x3, y2];
    } else if (side === 2) {
      const y1 = l1, y2 = y1 + l2, x2 = along + dir * l2, y3 = y2 + l3;
      d = `M${along} 0 V${y1} L${x2} ${y2} V${y3}`;
      end = [x2, y3];
    } else {
      const y1 = H - l1, y2 = y1 - l2, x2 = along + dir * l2, y3 = y2 - l3;
      d = `M${along} ${H} V${y1} L${x2} ${y2} V${y3}`;
      end = [x2, y3];
    }
    traces.push({
      d,
      end,
      pulse: i % 3 === 0,
      dur: Math.round((3 + r() * 5) * 10) / 10,
      delay: -Math.round(r() * 80) / 10,
    });
  }

  // parallel "bus" lines like a real board
  const buses: string[] = [];
  const busSpots: [number, number, boolean][] = [
    [80, 140, true], [1300, 720, true], [1340, 120, false], [60, 640, false],
  ];
  for (const [bx, by, horiz] of busSpots) {
    for (let k = 0; k < 6; k++) {
      buses.push(horiz ? `M${bx} ${by + k * 12} H${bx + 220}` : `M${bx + k * 12} ${by} V${by + 200}`);
    }
  }
  return { traces, buses };
}

const { traces, buses } = buildTraces();

export default function CircuitBoard() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-20" aria-hidden="true">
      {/* base gradient + faint grid */}
      <div className="absolute inset-0" style={{ background: "var(--board-radial)" }} />
      <div className="absolute inset-0 circuit-bg opacity-40" />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-60 [mask-image:radial-gradient(65%_70%_at_50%_45%,transparent_45%,#000_95%)]"
      >
        <defs>
          <filter id="boardGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g fill="none" stroke="var(--accent-ink)" strokeOpacity="0.16" strokeWidth="1.6" strokeLinejoin="round">
          {traces.map((t, i) => (
            <path key={i} d={t.d} />
          ))}
          {buses.map((b, i) => (
            <path key={`b${i}`} d={b} strokeOpacity="0.1" />
          ))}
        </g>
        <g fill="var(--color-bg)" stroke="var(--accent-ink)" strokeOpacity="0.35" strokeWidth="1.5">
          {traces.map((t, i) => (
            <circle key={i} cx={t.end[0]} cy={t.end[1]} r="4" />
          ))}
        </g>

        {/* light pulses */}
        <g fill="none" stroke="var(--trace-pulse-color)" strokeWidth="2.4" strokeLinecap="round" filter="url(#boardGlow)">
          {traces
            .filter((t) => t.pulse)
            .map((t, i) => (
              <path
                key={i}
                d={t.d}
                pathLength={1000}
                className="trace-pulse"
                style={{ ["--dur" as string]: `${t.dur}s`, ["--delay" as string]: `${t.delay}s` }}
              />
            ))}
        </g>
      </svg>
      {/* breathing edge glow */}
      <div className="absolute inset-0 animate-board-breathe" style={{ background: "var(--board-edge-glow)" }} />
    </div>
  );
}
