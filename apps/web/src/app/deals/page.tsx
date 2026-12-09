"use client";

import { useEffect, useState } from "react";
import { Copy, Flame, PackageCheck, ShoppingCart } from "lucide-react";
import { initialSeed } from "@naveed/shared";
import PageShell from "@/components/PageShell";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";
import { formatPKR } from "@/lib/format";
import { GlowCard } from "@/components/ui";

export default function DealsPage() {
  const { products, addToCart, showToast } = useStore();
  const [secondsLeft, setSecondsLeft] = useState(258_420);

  useEffect(() => {
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  const d = Math.floor(secondsLeft / 86400);
  const h = Math.floor((secondsLeft % 86400) / 3600);
  const m = Math.floor((secondsLeft % 3600) / 60);
  const s = secondsLeft % 60;

  const discounted = products.filter((p) => (p.compareAt && p.compareAt > p.price) || p.onSale);

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    showToast(`Copied coupon ${code}`);
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-5">
        {/* Flash hero */}
        <div className="glow-card mb-12 flex flex-wrap items-center justify-between gap-6 p-8 sm:p-10">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-lime">
              <Flame size={15} aria-hidden="true" /> Scheduled Flash Drop
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-[42px]">Deals, Coupons & Bundles</h1>
            <p className="mt-2 max-w-xl text-muted">
              Limited-time price drops on RTX 50-series GPUs, Ryzen X3D chips, and tested combo kits.
            </p>
          </div>
          <div className="flex gap-2" role="timer" aria-label="Sale countdown">
            {[
              { v: d, l: "Days" },
              { v: h, l: "Hrs" },
              { v: m, l: "Min" },
              { v: s, l: "Sec" },
            ].map((item) => (
              <div key={item.l} className="grid w-16 place-items-center rounded-2xl border border-lime/50 bg-bg py-2.5">
                <span className="font-mono text-2xl font-bold text-lime">{String(item.v).padStart(2, "0")}</span>
                <span className="font-mono text-[10px] uppercase text-muted">{item.l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Coupons */}
        <section className="mb-14">
          <h2 className="mb-5 font-display text-2xl font-bold">Active Promo Codes</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {initialSeed.coupons.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-4 rounded-2xl border border-dashed border-lime/50 bg-surface p-5">
                <div>
                  <p className="font-mono text-xl font-bold text-lime">{c.code}</p>
                  <p className="mt-1 text-sm text-muted">
                    {c.type === "PERCENT" ? `${c.value}% OFF` : `${formatPKR(c.value)} OFF`} on orders above {formatPKR(c.minOrder)}
                  </p>
                </div>
                <button
                  onClick={() => copyCode(c.code)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-lime px-4 py-2 font-mono text-xs font-semibold text-lime hover:bg-lime hover:text-black"
                >
                  <Copy size={13} aria-hidden="true" /> Copy
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Bundle deals */}
        <section className="mb-14">
          <h2 className="mb-5 font-display text-2xl font-bold">Combo Bundles</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {initialSeed.bundles.map((b) => (
              <GlowCard key={b.id} className="flex flex-col justify-between p-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/15 px-3 py-1 font-mono text-xs text-lime">
                    <PackageCheck size={14} aria-hidden="true" /> Save {formatPKR(b.regularSum - b.bundlePrice)}
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-bold">{b.title}</h3>
                  <p className="mt-1 text-sm text-muted">{b.subtitle}</p>
                  <ul className="mt-4 space-y-1.5 font-mono text-xs text-muted">
                    {b.items.map((it) => (
                      <li key={it.slug}>+ {it.title}</li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
                  <div>
                    <p className="font-mono text-2xl font-bold text-lime">{formatPKR(b.bundlePrice)}</p>
                    <p className="font-mono text-xs text-muted line-through">{formatPKR(b.regularSum)}</p>
                  </div>
                  <button
                    onClick={() =>
                      addToCart({
                        itemType: "build",
                        slug: b.slug,
                        title: b.title,
                        subtitle: "Combo Bundle",
                        price: b.bundlePrice,
                      })
                    }
                    className="btn-lime inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
                  >
                    <ShoppingCart size={15} aria-hidden="true" /> Grab Bundle
                  </button>
                </div>
              </GlowCard>
            ))}
          </div>
        </section>

        {/* Discounted Products */}
        <section>
          <h2 className="mb-5 font-display text-2xl font-bold">Discounted Hardware</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {discounted.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      </div>
    </PageShell>
  );
}
