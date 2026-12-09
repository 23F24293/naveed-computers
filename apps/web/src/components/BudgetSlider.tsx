"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { builds } from "@/data/mock";
import { formatLac, formatPKR } from "@/lib/format";
import { CountUp, SectionHeading } from "./ui";

/** Budget stops, spaced evenly along the track (so 1–7 Lac aren't crushed at the start). */
const STOPS = [50_000, 100_000, 200_000, 400_000, 700_000, 1_500_000];
const POS_MAX = 1000;
const SEG = POS_MAX / (STOPS.length - 1);
const SEGMENTS = 48;

function toBudget(pos: number) {
  const i = Math.min(STOPS.length - 2, Math.floor(pos / SEG));
  const f = (pos - i * SEG) / SEG;
  return Math.round((STOPS[i] + (STOPS[i + 1] - STOPS[i]) * f) / 10_000) * 10_000;
}
function toPos(budget: number) {
  for (let i = 0; i < STOPS.length - 1; i++) {
    if (budget <= STOPS[i + 1]) return (i + (budget - STOPS[i]) / (STOPS[i + 1] - STOPS[i])) * SEG;
  }
  return POS_MAX;
}
function tierOf(b: number) {
  if (b < 100_000) return "Entry";
  if (b < 250_000) return "Esports";
  if (b < 500_000) return "Mid-range";
  if (b < 900_000) return "High-end";
  return "Extreme";
}

export default function BudgetSlider() {
  const [budget, setBudget] = useState(300_000);
  const build = useMemo(() => {
    const fits = builds.filter((b) => b.price <= budget);
    return fits.length ? fits[fits.length - 1] : builds[0];
  }, [budget]);
  const pct = (toPos(budget) / POS_MAX) * 100;
  const lit = Math.round((pct / 100) * SEGMENTS);

  return (
    <section className="py-24" aria-labelledby="budget-heading">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHeading kicker="Shop by budget" title={<span id="budget-heading">Tell us your budget. We&apos;ll show you the FPS.</span>} />

        <div className="glow-card p-6 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">Your budget</p>
              <p className="text-gradient mt-1 font-display text-4xl font-bold tabular-nums sm:text-5xl">{formatPKR(budget)}</p>
            </div>
            <div className="flex items-center gap-3 border border-line bg-bg/60 px-4 py-2.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-cyan animate-ping-slow" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan" />
              </span>
              <span className="font-mono text-xs uppercase tracking-widest text-muted">Tier</span>
              <span key={tierOf(budget)} className="chip-enter font-display text-sm font-bold">{tierOf(budget)}</span>
            </div>
          </div>

          {/* power-meter slider */}
          <div className="relative mt-14 select-none">
            {/* floating value tag */}
            <div
              className="pointer-events-none absolute -top-11 z-10 -translate-x-1/2 transition-[left] duration-150 ease-out"
              style={{ left: `clamp(48px, ${pct}%, calc(100% - 48px))` }}
              aria-hidden="true"
            >
              <div className="budget-tag whitespace-nowrap px-3 py-1 font-mono text-xs font-bold text-white">{formatLac(budget)}</div>
            </div>

            <div className="relative h-7">
              <div className="flex h-full gap-[3px]" aria-hidden="true">
                {Array.from({ length: SEGMENTS }).map((_, i) => {
                  const on = i < lit;
                  const mix = Math.round((i / (SEGMENTS - 1)) * 100);
                  return (
                    <span
                      key={i}
                      className="meter-seg flex-1"
                      style={
                        on
                          ? {
                              background: `color-mix(in oklab, #22d3ee ${mix}%, #7c5cff)`,
                              boxShadow: `0 0 10px color-mix(in oklab, #22d3ee ${mix}%, #7c5cff)`,
                              transitionDelay: `${(i % 6) * 8}ms`,
                            }
                          : undefined
                      }
                      data-on={on || undefined}
                    />
                  );
                })}
              </div>
              {/* shimmer over the lit part */}
              <div className="meter-shimmer pointer-events-none absolute inset-y-0 left-0 overflow-hidden transition-[width] duration-150" style={{ width: `${pct}%` }} aria-hidden="true" />

              <label htmlFor="budget" className="sr-only">
                Budget in rupees
              </label>
              <input
                id="budget"
                type="range"
                min={0}
                max={POS_MAX}
                step={5}
                value={Math.round(toPos(budget))}
                aria-valuetext={formatPKR(budget)}
                onChange={(e) => setBudget(toBudget(Number(e.target.value)))}
                className="peer absolute -inset-y-3 inset-x-0 z-20 w-full cursor-grab opacity-0 active:cursor-grabbing"
              />
              {/* handle */}
              <span
                className="meter-thumb pointer-events-none absolute -inset-y-2 z-10 w-2 -translate-x-1/2 transition-[left] duration-150 ease-out peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-cyan"
                style={{ left: `${pct}%` }}
                aria-hidden="true"
              />
            </div>

            {/* preset ticks, positioned on the track */}
            <div className="relative mt-3 h-12">
              {STOPS.map((s, i) => {
                const left = (i / (STOPS.length - 1)) * 100;
                const active = budget === s;
                const reached = budget >= s;
                const align = i === 0 ? "translate-x-0 items-start" : i === STOPS.length - 1 ? "-translate-x-full items-end" : "-translate-x-1/2 items-center";
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setBudget(s)}
                    className={`group absolute top-0 flex flex-col gap-1.5 ${align}`}
                    style={{ left: `${left}%` }}
                    aria-label={`Set budget to ${formatPKR(s)}`}
                  >
                    <span className={`h-2.5 w-px ${reached ? "bg-cyan shadow-[0_0_6px_#22d3ee]" : "bg-line"}`} />
                    <span
                      className={`border px-2 py-1 font-mono text-[11px] transition sm:text-xs ${
                        active
                          ? "border-lime bg-lime text-white shadow-[0_0_16px_rgb(124_92_255/0.6)]"
                          : reached
                            ? "border-lime/40 text-fg group-hover:border-lime"
                            : "border-line text-muted group-hover:border-lime group-hover:text-fg"
                      }`}
                    >
                      {i === 0 ? "50k" : formatLac(s)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.3fr]">
            <div className="rounded-2xl border border-line bg-bg/60 p-6">
              <p className="font-mono text-xs uppercase tracking-widest text-lime">Recommended · {build.tier}</p>
              <p className="mt-2 font-display text-3xl font-bold italic">{build.name}</p>
              <ul className="mt-4 space-y-1.5 text-sm text-muted">
                <li>⟶ {build.cpu}</li>
                <li>⟶ {build.gpu}</li>
                <li>⟶ {build.ram} · {build.storage}</li>
              </ul>
              <p className="mt-5 font-mono text-xl font-bold">{formatPKR(build.price)}</p>
              <Link href={`/builds/${build.slug}`} className="btn-lime mt-5 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
                View this build <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {build.fps.map((f) => (
                <div key={f.game} className="flex flex-col justify-between rounded-2xl border border-line bg-bg/60 p-4 sm:p-6">
                  <p className="text-sm text-muted">{f.game}</p>
                  <p className="mt-6">
                    <CountUp key={`${build.slug}-${f.game}`} to={f.fps} className="font-mono text-4xl font-bold text-lime sm:text-5xl" />
                    <span className="ml-1 font-mono text-xs text-muted">FPS</span>
                  </p>
                  <div className="mt-3 h-1.5 overflow-hidden bg-line">
                    <div className="h-full bg-gradient-to-r from-lime to-cyan shadow-[0_0_10px_#7c5cff] transition-all duration-700" style={{ width: `${Math.min(100, (f.fps / 600) * 100)}%` }} />
                  </div>
                </div>
              ))}
              <p className="col-span-3 text-xs text-muted">Average FPS at 1080p high settings. Sample figures — final numbers come from our own benchmarks.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
