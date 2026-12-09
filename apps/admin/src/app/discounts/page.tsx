"use client";

import { useEffect, useState } from "react";
import type { DiscountRule } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, formatPKR, initialSeed } from "@/lib/adminApi";

export default function DiscountsPage() {
  const [rules, setRules] = useState<DiscountRule[]>(initialSeed.discounts);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<DiscountRule["type"]>("PERCENT");
  const [value, setValue] = useState(10);
  const [scope, setScope] = useState<DiscountRule["scope"]>("CATEGORY");
  const [target, setTarget] = useState("graphics-cards");

  useEffect(() => {
    adminFetch<{ items: DiscountRule[] }>("/admin/discounts").then((d) => setRules(d.items)).catch(() => {});
  }, []);

  const createRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = { title, type, value: Number(value), scope, target, active: true };
    try {
      const d = await adminFetch<{ discount: DiscountRule }>("/admin/discounts", { method: "POST", body: JSON.stringify(payload) });
      setRules((prev) => [d.discount, ...prev]);
    } catch {
      setRules((prev) => [{ id: `dsc-${Date.now()}`, ...payload }, ...prev]);
    }
    setTitle("");
  };

  const toggleRule = async (r: DiscountRule) => {
    setRules((prev) => prev.map((x) => (x.id === r.id ? { ...x, active: !x.active } : x)));
    try {
      await adminFetch(`/admin/discounts/${r.id}`, { method: "PUT", body: JSON.stringify({ active: !r.active }) });
    } catch {
      // local
    }
  };

  return (
    <AdminShell title="Discounts & Scheduled Sales" subtitle="Manage product, category, and brand offers">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <form onSubmit={createRule} className="panel space-y-4 p-6">
          <h2 className="font-display text-xl font-bold">Create Sale Rule</h2>
          <div>
            <label className="mb-1 block text-xs text-muted">Campaign Title *</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Weekend GPU Drop" className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-muted">Type</label>
              <select value={type} onChange={(e) => setType(e.target.value as DiscountRule["type"])} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm">
                <option value="PERCENT">% Off</option>
                <option value="FIXED">Fixed PKR Off</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted">Value</label>
              <input type="number" value={value} onChange={(e) => setValue(Number(e.target.value))} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-sm text-lime" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-muted">Applies To</label>
              <select value={scope} onChange={(e) => setScope(e.target.value as DiscountRule["scope"])} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm">
                <option value="CATEGORY">Category</option>
                <option value="BRAND">Brand</option>
                <option value="PRODUCT">Product Slug</option>
                <option value="ALL">Entire Store</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted">Target</label>
              <input value={target} onChange={(e) => setTarget(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-xs" />
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-bg/60 p-4">
            <p className="font-mono text-[10px] uppercase text-muted">Live Badge Preview</p>
            <span className="mt-2 inline-block rounded-full bg-lime px-3 py-1 font-mono text-xs font-bold text-white shadow-[0_0_16px_#ff2e54]">
              {type === "PERCENT" ? `−${value}% OFF` : `SAVE ${formatPKR(value)}`}
            </span>
          </div>
          <button type="submit" className="btn-lime w-full rounded-full py-3 text-sm font-semibold">Launch Discount</button>
        </form>

        <div className="panel p-6">
          <h2 className="font-display text-xl font-bold">Active & Scheduled Rules ({rules.length})</h2>
          <ul className="mt-4 space-y-3">
            {rules.map((r) => (
              <li key={r.id} className="flex items-center justify-between rounded-2xl border border-line bg-bg/60 p-4">
                <div>
                  <p className="font-semibold">{r.title}</p>
                  <p className="font-mono text-xs text-muted">
                    {r.scope}: {r.target || "ALL"} · {r.type === "PERCENT" ? `${r.value}% OFF` : formatPKR(r.value)}
                  </p>
                </div>
                <button
                  onClick={() => toggleRule(r)}
                  className={`rounded-full px-3.5 py-1 font-mono text-xs font-semibold ${r.active ? "bg-lime text-black" : "border border-line text-muted"}`}
                >
                  {r.active ? "Active" : "Paused"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AdminShell>
  );
}
