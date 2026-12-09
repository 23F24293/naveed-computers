"use client";

import { useEffect, useState } from "react";
import type { BundleDeal } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, formatPKR, initialSeed } from "@/lib/adminApi";

export default function BundlesPage() {
  const [bundles, setBundles] = useState<BundleDeal[]>(initialSeed.bundles);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [bundlePrice, setBundlePrice] = useState(250000);
  const [regularSum, setRegularSum] = useState(270000);

  useEffect(() => {
    adminFetch<{ items: BundleDeal[] }>("/admin/bundles").then((d) => setBundles(d.items)).catch(() => {});
  }, []);

  const addBundle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = { title, subtitle, bundlePrice, regularSum, items: [{ title: "Included Hardware Combo", slug: "combo" }] };
    try {
      const d = await adminFetch<{ bundle: BundleDeal }>("/admin/bundles", { method: "POST", body: JSON.stringify(payload) });
      setBundles((prev) => [d.bundle, ...prev]);
    } catch {
      setBundles((prev) => [{ id: `bnd-${Date.now()}`, slug: "new-bundle", active: true, ...payload }, ...prev]);
    }
    setTitle("");
    setSubtitle("");
  };

  return (
    <AdminShell title="Bundle Deals" subtitle="PC + Monitor and CPU + Motherboard + RAM kits">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <form onSubmit={addBundle} className="panel space-y-4 p-6">
          <h2 className="font-display text-xl font-bold">New Combo Deal</h2>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Bundle title" className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm" />
          <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Short pitch" className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-muted">Bundle Price</label>
              <input type="number" value={bundlePrice} onChange={(e) => setBundlePrice(Number(e.target.value))} className="w-full rounded-xl border border-line bg-bg px-3 py-2 font-mono text-sm text-lime" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted">Regular Total</label>
              <input type="number" value={regularSum} onChange={(e) => setRegularSum(Number(e.target.value))} className="w-full rounded-xl border border-line bg-bg px-3 py-2 font-mono text-sm" />
            </div>
          </div>
          <button type="submit" className="btn-lime w-full rounded-full py-3 text-sm font-semibold">Publish Bundle</button>
        </form>

        <div className="space-y-4">
          {bundles.map((b) => (
            <div key={b.id} className="panel p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold">{b.title}</h3>
                <span className="rounded-full bg-lime/15 px-3 py-1 font-mono text-xs text-lime">
                  Save {formatPKR(b.regularSum - b.bundlePrice)}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted">{b.subtitle}</p>
              <p className="mt-3 font-mono text-lg font-bold text-lime">
                {formatPKR(b.bundlePrice)} <span className="text-xs font-normal text-muted line-through">{formatPKR(b.regularSum)}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
