"use client";

import { useEffect, useState } from "react";
import type { Coupon } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, formatPKR, initialSeed } from "@/lib/adminApi";

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>(initialSeed.coupons);
  const [code, setCode] = useState("");
  const [type, setType] = useState<"PERCENT" | "FIXED">("FIXED");
  const [value, setValue] = useState(5000);
  const [minOrder, setMinOrder] = useState(50000);
  const [usageLimit, setUsageLimit] = useState(50);

  useEffect(() => {
    adminFetch<{ items: Coupon[] }>("/admin/coupons").then((d) => setCoupons(d.items)).catch(() => {});
  }, []);

  const addCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    const payload = { code: code.toUpperCase(), type, value, minOrder, usageLimit, expiresAt: "2026-12-31" };
    try {
      const d = await adminFetch<{ coupon: Coupon }>("/admin/coupons", { method: "POST", body: JSON.stringify(payload) });
      setCoupons((prev) => [d.coupon, ...prev]);
    } catch {
      setCoupons((prev) => [{ id: `cpn-${Date.now()}`, usedCount: 0, active: true, ...payload }, ...prev]);
    }
    setCode("");
  };

  return (
    <AdminShell title="Promo Coupons" subtitle="Create checkout discount codes">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <form onSubmit={addCoupon} className="panel space-y-4 p-6">
          <h2 className="font-display text-xl font-bold">New Coupon Code</h2>
          <input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code (e.g. PESHAWAR10)" className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-sm uppercase" />
          <div className="grid grid-cols-2 gap-3">
            <select value={type} onChange={(e) => setType(e.target.value as "PERCENT" | "FIXED")} className="rounded-xl border border-line bg-bg px-3 py-2.5 text-sm">
              <option value="FIXED">Fixed PKR</option>
              <option value="PERCENT">Percent %</option>
            </select>
            <input type="number" value={value} onChange={(e) => setValue(Number(e.target.value))} className="rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-sm text-lime" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-muted">Min Order</label>
              <input type="number" value={minOrder} onChange={(e) => setMinOrder(Number(e.target.value))} className="w-full rounded-xl border border-line bg-bg px-3 py-2 font-mono text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted">Usage Limit</label>
              <input type="number" value={usageLimit} onChange={(e) => setUsageLimit(Number(e.target.value))} className="w-full rounded-xl border border-line bg-bg px-3 py-2 font-mono text-sm" />
            </div>
          </div>
          <button type="submit" className="btn-lime w-full rounded-full py-3 text-sm font-semibold">Create Coupon</button>
        </form>

        <div className="panel overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line font-mono text-[11px] uppercase text-muted">
              <tr>
                <th className="p-4">Code</th>
                <th className="p-4">Discount</th>
                <th className="p-4">Min Order</th>
                <th className="p-4">Used</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td className="p-4 font-mono font-bold text-lime">{c.code}</td>
                  <td className="p-4 font-mono">{c.type === "PERCENT" ? `${c.value}%` : formatPKR(c.value)}</td>
                  <td className="p-4 font-mono text-xs text-muted">{formatPKR(c.minOrder)}</td>
                  <td className="p-4 font-mono text-xs">{c.usedCount} / {c.usageLimit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
