"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShoppingCart } from "lucide-react";
import PageShell from "@/components/PageShell";
import { useStore } from "@/context/StoreContext";
import { discountPercent, formatLac, formatPKR } from "@/lib/format";
import { HardwareArt } from "@/components/HardwareArt";
import { GlowCard } from "@/components/ui";

const tiers = ["All", "Entry 1080p", "High 1080p", "Ultra 1440p", "Extreme 4K"];

export default function BuildsPage() {
  const { builds, addToCart } = useStore();
  const [tier, setTier] = useState("All");
  const [maxBudget, setMaxBudget] = useState(1_500_000);

  const list = useMemo(
    () => builds.filter((b) => (tier === "All" || b.tier === tier) && b.price <= maxBudget),
    [builds, tier, maxBudget]
  );

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">Ready-to-Play Rigs</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-[42px]">Prebuilt Gaming PCs</h1>
            <p className="mt-2 max-w-2xl text-muted">
              Every build is assembled with original parts, clean cable management, and 24-hour stress testing before delivery.
            </p>
          </div>
          <Link href="/builder" className="btn-lime inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
            Or build your own <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {/* Filters */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {tiers.map((t) => (
              <button
                key={t}
                onClick={() => setTier(t)}
                className={`rounded-full border px-4 py-2 font-mono text-xs transition ${
                  tier === t ? "border-lime bg-lime font-semibold text-black" : "border-line text-muted hover:border-lime hover:text-fg"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 rounded-full border border-line bg-surface px-4 py-2">
            <span className="font-mono text-xs text-muted">Max: {formatLac(maxBudget)}</span>
            <input
              type="range"
              min={150_000}
              max={1_500_000}
              step={50_000}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="w-36 accent-lime"
              aria-label="Maximum build budget"
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {list.map((b) => {
            const off = discountPercent(b.price, b.compareAt);
            return (
              <GlowCard key={b.slug} className="flex flex-col p-6">
                <div className="grid gap-6 sm:grid-cols-[200px_1fr]">
                  <Link href={`/builds/${b.slug}`} className="relative grid aspect-square place-items-center rounded-2xl bg-gradient-to-b from-raised to-bg p-4">
                    <div className="absolute h-24 w-24 rounded-full bg-lime/25 blur-2xl animate-breathe" aria-hidden="true" />
                    <HardwareArt kind="build" className="relative h-32 w-36" />
                    {off && (
                      <span className="absolute left-3 top-3 rounded-full bg-lime px-2.5 py-1 font-mono text-[11px] font-bold text-black">
                        −{off}%
                      </span>
                    )}
                  </Link>
                  <div className="flex flex-col">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs uppercase tracking-widest text-lime">{b.tier}</span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-lime">
                        <CheckCircle2 size={13} aria-hidden="true" /> 24h Tested
                      </span>
                    </div>
                    <Link href={`/builds/${b.slug}`} className="mt-1 font-display text-3xl font-bold italic hover:text-lime">
                      {b.name}
                    </Link>
                    <p className="mt-1 text-sm text-muted">{b.tagline}</p>

                    <ul className="mt-3 grid grid-cols-2 gap-1.5 font-mono text-xs text-muted">
                      <li>CPU: <span className="text-fg">{b.cpu}</span></li>
                      <li>GPU: <span className="text-fg">{b.gpu}</span></li>
                      <li>RAM: <span className="text-fg">{b.ram}</span></li>
                      <li>SSD: <span className="text-fg">{b.storage}</span></li>
                    </ul>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {b.fps.map((f) => (
                        <span key={f.game} className="rounded-lg border border-line bg-bg/80 px-2.5 py-1 font-mono text-[11px]">
                          {f.game}: <strong className="text-lime">{f.fps1080p} FPS</strong>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                  <div>
                    <p className="font-mono text-2xl font-bold text-lime">{formatPKR(b.price)}</p>
                    <p className="font-mono text-xs text-muted">
                      {formatLac(b.price)}
                      {b.compareAt && <span className="ml-2 line-through">{formatPKR(b.compareAt)}</span>}
                    </p>
                  </div>
                  <div className="flex gap-2.5">
                    <Link href={`/builds/${b.slug}`} className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold hover:border-lime hover:text-lime">
                      Full Specs
                    </Link>
                    <button
                      onClick={() =>
                        addToCart({
                          itemType: "build",
                          slug: b.slug,
                          title: `${b.name} Gaming PC`,
                          subtitle: `${b.cpu} · ${b.gpu}`,
                          price: b.price,
                        })
                      }
                      className="btn-lime inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
                    >
                      <ShoppingCart size={16} aria-hidden="true" /> Add to Cart
                    </button>
                  </div>
                </div>
              </GlowCard>
            );
          })}
        </div>
      </div>
    </PageShell>
  );
}
