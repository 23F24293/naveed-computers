"use client";

import { useEffect, useState } from "react";
import type { Product } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, initialSeed } from "@/lib/adminApi";

export default function InventoryPage() {
  const [items, setItems] = useState<Product[]>(initialSeed.products);

  useEffect(() => {
    adminFetch<{ items: Product[] }>("/admin/products")
      .then((d) => setItems(d.items))
      .catch(() => {});
  }, []);

  const adjustStock = async (p: Product, delta: number) => {
    const nextStock = Math.max(0, p.stock + delta);
    const nextStatus = nextStock === 0 ? "OUT_OF_STOCK" : "PUBLISHED";
    setItems((prev) => prev.map((it) => (it.id === p.id ? { ...it, stock: nextStock, status: nextStatus } : it)));
    try {
      await adminFetch(`/admin/products/${p.id}`, {
        method: "PUT",
        body: JSON.stringify({ stock: nextStock, status: nextStatus }),
      });
    } catch {
      // local fallback
    }
  };

  return (
    <AdminShell title="Inventory & Stock Alerts" subtitle="Quick restock and low-stock monitoring">
      <div className="panel overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line font-mono text-[11px] uppercase text-muted">
            <tr>
              <th className="px-5 py-3">SKU</th>
              <th className="px-5 py-3">Item</th>
              <th className="px-5 py-3">Stock Level</th>
              <th className="px-5 py-3 text-right">Quick Adjust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((p) => (
              <tr key={p.id}>
                <td className="px-5 py-3 font-mono text-xs text-muted">{p.sku}</td>
                <td className="px-5 py-3 font-medium">{p.name}</td>
                <td className="px-5 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${p.stock === 0 ? "bg-red-500/20 text-red-400" : p.stock <= 5 ? "bg-amber-500/20 text-amber-300" : "bg-lime/15 text-lime"}`}>
                    {p.stock} units
                  </span>
                </td>
                <td className="px-5 py-3 text-right">
                  <div className="inline-flex gap-1.5">
                    <button onClick={() => adjustStock(p, -1)} className="rounded-lg border border-line px-2.5 py-1 font-mono text-xs hover:border-lime">−1</button>
                    <button onClick={() => adjustStock(p, 1)} className="rounded-lg border border-line px-2.5 py-1 font-mono text-xs hover:border-lime">+1</button>
                    <button onClick={() => adjustStock(p, 5)} className="rounded-lg border border-lime/40 bg-lime/10 px-2.5 py-1 font-mono text-xs text-lime">+5</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
