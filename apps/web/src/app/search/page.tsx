"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import PageShell from "@/components/PageShell";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";
import { formatPKR } from "@/lib/format";

function SearchInner() {
  const sp = useSearchParams();
  const initialQ = sp.get("q") || "";
  const [query, setQuery] = useState(initialQ);
  const { products, builds } = useStore();

  const { matchedProducts, matchedBuilds } = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { matchedProducts: products, matchedBuilds: builds };
    return {
      matchedProducts: products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.highlights.some((h) => h.toLowerCase().includes(q))
      ),
      matchedBuilds: builds.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.cpu.toLowerCase().includes(q) ||
          b.gpu.toLowerCase().includes(q)
      ),
    };
  }, [query, products, builds]);

  return (
    <div className="mx-auto max-w-7xl px-5">
      <h1 className="font-display text-4xl font-bold">Search Hardware & Builds</h1>
      <div className="mt-5 flex items-center gap-3 rounded-2xl border border-lime/40 bg-surface px-5 py-3.5">
        <Search size={18} className="text-lime" aria-hidden="true" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search RTX 5070, AM5, 850W PSU, Ryzen..."
          className="w-full bg-transparent text-base outline-none placeholder:text-muted"
        />
      </div>

      {matchedBuilds.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 font-display text-xl font-bold text-lime">Prebuilt Gaming PCs ({matchedBuilds.length})</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {matchedBuilds.map((b) => (
              <Link key={b.slug} href={`/builds/${b.slug}`} className="glow-card p-5 hover:border-lime">
                <p className="font-mono text-xs text-lime">{b.tier}</p>
                <p className="mt-1 font-display text-2xl font-bold italic">{b.name}</p>
                <p className="mt-1 font-mono text-xs text-muted">{b.cpu} · {b.gpu}</p>
                <p className="mt-3 font-mono text-lg font-bold">{formatPKR(b.price)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="mb-4 font-display text-xl font-bold">Products ({matchedProducts.length})</h2>
        {matchedProducts.length === 0 ? (
          <p className="rounded-2xl border border-line bg-surface p-8 text-muted">No products matched &ldquo;{query}&rdquo;.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {matchedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function SearchPage() {
  return (
    <PageShell>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-5 text-muted">Searching catalog...</div>}>
        <SearchInner />
      </Suspense>
    </PageShell>
  );
}
