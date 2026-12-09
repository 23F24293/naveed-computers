"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Download, Edit3, Plus, Search, Trash2 } from "lucide-react";
import type { Product } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, formatPKR, initialSeed } from "@/lib/adminApi";

export default function AdminProductsPage() {
  const [items, setItems] = useState<Product[]>(initialSeed.products);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");

  useEffect(() => {
    adminFetch<{ items: Product[] }>("/admin/products")
      .then((d) => setItems(d.items))
      .catch(() => {});
  }, []);

  const filtered = useMemo(
    () =>
      items.filter(
        (p) =>
          (cat === "all" || p.category === cat) &&
          (p.name.toLowerCase().includes(query.toLowerCase()) || p.sku.toLowerCase().includes(query.toLowerCase()))
      ),
    [items, query, cat]
  );

  const handleDelete = async (id: string) => {
    try {
      await adminFetch(`/admin/products/${id}`, { method: "DELETE" });
    } catch {
      // local fallback
    }
    setItems((prev) => prev.filter((p) => p.id !== id));
  };

  const exportCsv = () => {
    const rows = [["SKU", "Name", "Brand", "Category", "Price", "Stock", "Status"], ...filtered.map((p) => [p.sku, `"${p.name}"`, p.brand, p.category, String(p.price), String(p.stock), p.status])];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "naveed-products.csv";
    a.click();
  };

  return (
    <AdminShell
      title="Products Catalog"
      subtitle={`${filtered.length} hardware SKUs`}
      actions={
        <>
          <button onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 font-mono text-xs hover:border-lime hover:text-lime">
            <Download size={14} /> Export CSV
          </button>
          <Link href="/products/new" className="btn-lime inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold">
            <Plus size={14} /> Add Product
          </Link>
        </>
      }
    >
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-line bg-surface px-4">
          <Search size={16} className="text-lime" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product name or SKU..."
            className="w-full bg-transparent py-2.5 text-sm outline-none"
          />
        </div>
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-lime"
        >
          <option value="all">All Categories</option>
          {initialSeed.categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line font-mono text-[11px] uppercase text-muted">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Stock</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-raised/40">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold">{p.name}</p>
                    <p className="font-mono text-[11px] text-muted">{p.sku} · {p.brand} · {p.condition}</p>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs capitalize text-muted">{p.category.replace("-", " ")}</td>
                  <td className="px-5 py-3.5 font-mono">
                    <span className="font-bold text-lime">{formatPKR(p.price)}</span>
                    {p.compareAt && <span className="ml-2 text-xs text-muted line-through">{formatPKR(p.compareAt)}</span>}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs">{p.stock}</td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] ${p.stock > 0 ? "bg-lime/15 text-lime" : "bg-red-500/15 text-red-400"}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex gap-2">
                      <Link href={`/products/${p.id}`} className="grid h-8 w-8 place-items-center rounded-full border border-line hover:border-lime hover:text-lime" aria-label={`Edit ${p.name}`}>
                        <Edit3 size={14} />
                      </Link>
                      <button onClick={() => handleDelete(p.id)} className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted hover:border-red-400 hover:text-red-400" aria-label={`Delete ${p.name}`}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
