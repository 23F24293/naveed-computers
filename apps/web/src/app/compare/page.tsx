"use client";

import Link from "next/link";
import { GitCompareArrows, ShoppingCart, Trash2 } from "lucide-react";
import PageShell from "@/components/PageShell";
import { HardwareArt } from "@/components/HardwareArt";
import { useStore } from "@/context/StoreContext";
import { formatPKR } from "@/lib/format";

export default function ComparePage() {
  const { compare, products, toggleCompare, clearCompare, addToCart } = useStore();
  const items = products.filter((p) => compare.includes(p.slug));
  const specKeys = Array.from(new Set(items.flatMap((i) => Object.keys(i.specs))));

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">Side-by-Side Specs</p>
            <h1 className="mt-2 font-display text-4xl font-bold">Compare Hardware ({items.length}/4)</h1>
          </div>
          {items.length > 0 && (
            <button onClick={clearCompare} className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 font-mono text-xs text-muted hover:border-lime hover:text-lime">
              <Trash2 size={14} /> Clear compare
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="glow-card mt-8 p-12 text-center">
            <GitCompareArrows size={40} className="mx-auto text-lime/40" aria-hidden="true" />
            <p className="mt-4 font-display text-2xl font-bold">No products selected to compare</p>
            <p className="mt-2 text-muted">Click the compare icon on any product card in the shop.</p>
            <Link href="/shop" className="btn-lime mt-6 inline-block rounded-full px-6 py-3 text-sm font-semibold">
              Browse Hardware
            </Link>
          </div>
        ) : (
          <div className="mt-8 overflow-x-auto rounded-3xl border border-line bg-surface">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-line">
                  <th className="w-44 p-5 font-mono text-xs uppercase text-muted">Specification</th>
                  {items.map((p) => (
                    <th key={p.id} className="p-5 align-top">
                      <div className="mb-3 grid h-24 place-items-center rounded-2xl bg-bg p-3">
                        <HardwareArt kind={p.category} className="h-16 w-24" />
                      </div>
                      <p className="font-mono text-[11px] text-lime">{p.brand}</p>
                      <Link href={`/product/${p.slug}`} className="font-display text-lg font-bold hover:text-lime">
                        {p.name}
                      </Link>
                      <p className="mt-1 font-mono text-base font-bold text-lime">{formatPKR(p.price)}</p>
                      <div className="mt-3 flex gap-2">
                        <button
                          onClick={() => addToCart({ itemType: "product", slug: p.slug, title: p.name, category: p.category, price: p.price })}
                          className="btn-lime inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold"
                        >
                          <ShoppingCart size={13} /> Add
                        </button>
                        <button onClick={() => toggleCompare(p.slug)} className="rounded-full border border-line px-3 py-1.5 font-mono text-xs text-muted hover:text-red-400">
                          Remove
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                <tr>
                  <td className="p-4 font-mono text-xs uppercase text-muted">Warranty</td>
                  {items.map((p) => (
                    <td key={p.id} className="p-4 font-mono text-xs">{p.warranty}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-mono text-xs uppercase text-muted">Stock</td>
                  {items.map((p) => (
                    <td key={p.id} className={`p-4 font-mono text-xs ${p.stock > 0 ? "text-lime" : "text-muted"}`}>
                      {p.stock > 0 ? `${p.stock} available` : "Out of stock"}
                    </td>
                  ))}
                </tr>
                {specKeys.map((k) => (
                  <tr key={k}>
                    <td className="p-4 font-mono text-xs uppercase text-muted">{k}</td>
                    {items.map((p) => (
                      <td key={p.id} className="p-4 font-mono text-xs">
                        {p.specs[k] !== undefined ? String(p.specs[k]) : "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageShell>
  );
}
