"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, ExternalLink, EyeOff, Eye, PackageSearch, Pencil, Plus, Search, Trash2, WifiOff } from "lucide-react";
import type { Product, ProductStatus } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import {
  ConfirmDialog,
  EmptyState,
  ProductThumb,
  STORE_URL,
  StatusBadge,
  StockBadge,
  notifyStockChanged,
  statusForStock,
  stockLevel,
  useToast,
} from "@/components/ui";
import { adminFetch, formatPKR, getAdminUser, initialSeed } from "@/lib/adminApi";

type Tab = "all" | "ok" | "low" | "out" | "hidden";
const PAGE_SIZE = 25;
const categoryName = new Map(initialSeed.categories.map((c) => [c.slug, c.name]));

function matchesTab(p: Product, tab: Tab) {
  if (tab === "all") return true;
  if (tab === "hidden") return p.status === "DRAFT";
  if (p.status === "DRAFT") return false; // stock tabs only cover products that are for sale
  return stockLevel(p) === tab;
}

/** Inline stock editor: type a number, press Enter (or click away) to save. */
function StockCell({ product, onSave }: { product: Product; onSave: (p: Product, stock: number) => Promise<boolean> }) {
  const [value, setValue] = useState(String(product.stock));
  const [saving, setSaving] = useState(false);
  useEffect(() => setValue(String(product.stock)), [product.stock]);

  const commit = async () => {
    const n = Math.max(0, Math.floor(Number(value)));
    if (!Number.isFinite(n) || n === product.stock) {
      setValue(String(product.stock));
      return;
    }
    setSaving(true);
    const ok = await onSave(product, n);
    setSaving(false);
    if (!ok) setValue(String(product.stock));
  };

  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        min={0}
        inputMode="numeric"
        value={value}
        disabled={saving}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          if (e.key === "Escape") setValue(String(product.stock));
        }}
        aria-label={`Stock for ${product.name}`}
        className="field w-20 py-1.5 text-center font-mono"
      />
      <StockBadge stock={product.stock} />
    </div>
  );
}

export default function AdminProductsPage() {
  const toast = useToast();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [tab, setTab] = useState<Tab>("all");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Product[] | null>(null);
  const isOwner = getAdminUser()?.role === "OWNER";

  useEffect(() => {
    // Deep links such as /products?tab=out from the dashboard or stock alerts.
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t && ["all", "ok", "low", "out", "hidden"].includes(t)) setTab(t as Tab);
    adminFetch<{ items: Product[] }>("/admin/products")
      .then((d) => setItems(d.items))
      .catch(() => {
        setOffline(true);
        setItems(initialSeed.products);
      })
      .finally(() => setLoading(false));
  }, []);

  const counts = useMemo(() => {
    const c: Record<Tab, number> = { all: items.length, ok: 0, low: 0, out: 0, hidden: 0 };
    for (const p of items) {
      if (p.status === "DRAFT") c.hidden++;
      else c[stockLevel(p)]++;
    }
    return c;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (p) =>
        matchesTab(p, tab) &&
        (cat === "all" || p.category === cat) &&
        (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q))
    );
  }, [items, query, cat, tab]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount - 1);
  const visible = filtered.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  const allVisibleSelected = visible.length > 0 && visible.every((p) => selected.has(p.id));

  useEffect(() => setPage(0), [query, cat, tab]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleVisible = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      visible.forEach((p) => (allVisibleSelected ? next.delete(p.id) : next.add(p.id)));
      return next;
    });

  const saveStock = async (p: Product, stock: number) => {
    const status = statusForStock(p, stock);
    try {
      const { product } = await adminFetch<{ product: Product }>(`/admin/products/${p.id}`, {
        method: "PUT",
        body: JSON.stringify({ stock, status }),
      });
      setItems((prev) => prev.map((x) => (x.id === p.id ? product : x)));
      notifyStockChanged();
      toast(`Stock for “${p.name}” set to ${stock}.`);
      return true;
    } catch (e) {
      toast(`Couldn't save stock: ${e instanceof Error ? e.message : "API unavailable"}`, "error");
      return false;
    }
  };

  const bulkStatus = async (status: ProductStatus) => {
    const ids = [...selected];
    setBusy(true);
    try {
      const res = await adminFetch<{ changed: number; items: Product[] }>("/admin/products/bulk-status", {
        method: "POST",
        body: JSON.stringify({ ids, status }),
      });
      setItems(res.items);
      setSelected(new Set());
      notifyStockChanged();
      toast(status === "DRAFT" ? `${res.changed} products hidden from the store.` : `${res.changed} products are now shown in the store.`);
    } catch (e) {
      toast(`Couldn't update: ${e instanceof Error ? e.message : "API unavailable"}`, "error");
    } finally {
      setBusy(false);
    }
  };

  const doDelete = async () => {
    if (!confirmDelete) return;
    const ids = confirmDelete.map((p) => p.id);
    setBusy(true);
    try {
      const res = await adminFetch<{ removed: number; items: Product[] }>("/admin/products/bulk-delete", {
        method: "POST",
        body: JSON.stringify({ ids }),
      });
      setItems(res.items);
      setSelected((prev) => {
        const next = new Set(prev);
        ids.forEach((id) => next.delete(id));
        return next;
      });
      notifyStockChanged();
      toast(res.removed === 1 ? `Deleted “${confirmDelete[0].name}”.` : `Deleted ${res.removed} products.`);
      setConfirmDelete(null);
    } catch (e) {
      toast(`Couldn't delete: ${e instanceof Error ? e.message : "API unavailable"}`, "error");
    } finally {
      setBusy(false);
    }
  };

  // Publishing with status PUBLISHED is fine for in-stock items; sold-out ones will show "Out of stock".
  const showInStore = () => bulkStatus("PUBLISHED");

  const exportCsv = () => {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const rows = [
      ["SKU", "Name", "Brand", "Category", "Price", "Stock", "Status"],
      ...filtered.map((p) => [p.sku, esc(p.name), esc(p.brand), categoryName.get(p.category) ?? p.category, String(p.price), String(p.stock), p.status]),
    ];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "naveed-products.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { key: Tab; label: string; tone?: string }[] = [
    { key: "all", label: "All" },
    { key: "ok", label: "In stock" },
    { key: "low", label: "Low stock", tone: "text-warn" },
    { key: "out", label: "Out of stock", tone: "text-danger" },
    { key: "hidden", label: "Hidden" },
  ];

  return (
    <AdminShell
      title="Products"
      subtitle={loading ? "Loading…" : `${items.length} products in your catalog`}
      actions={
        <>
          <button onClick={exportCsv} className="btn-ghost inline-flex h-9 items-center gap-1.5 px-3 text-xs">
            <Download size={14} /> Export
          </button>
          <Link href="/products/new" className="btn-lime inline-flex h-9 items-center gap-1.5 px-4 text-xs">
            <Plus size={14} /> Add product
          </Link>
        </>
      }
    >
      {offline && (
        <div className="mb-4 flex items-center gap-2 border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger" role="alert">
          <WifiOff size={16} /> Can&apos;t reach the API, so you&apos;re seeing a saved copy and changes won&apos;t be saved. Start it with <code className="font-mono">npm run dev:api</code>.
        </div>
      )}

      {/* Stock tabs */}
      <div className="mb-4 flex gap-1 overflow-x-auto border-b border-line" role="tablist" aria-label="Filter by stock">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`-mb-px shrink-0 border-b-2 px-4 py-2.5 text-sm transition ${
              tab === t.key ? "border-lime font-semibold text-fg" : "border-transparent text-muted hover:text-fg"
            }`}
          >
            {t.label} <span className={`ml-1 font-mono text-xs ${counts[t.key] > 0 && t.tone ? t.tone : "text-muted"}`}>{counts[t.key]}</span>
          </button>
        ))}
      </div>

      {/* Search + category */}
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="flex min-w-64 flex-1 items-center gap-2 border border-line bg-surface px-3 focus-within:border-lime">
          <Search size={16} className="text-muted" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, brand or SKU…"
            className="w-full bg-transparent py-2.5 text-sm outline-none"
          />
        </label>
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category" className="field w-auto min-w-48 bg-surface">
          <option value="all">All categories</option>
          {initialSeed.categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Bulk actions */}
      {selected.size > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 border border-lime/40 bg-lime/5 px-4 py-2.5" role="region" aria-label="Bulk actions">
          <span className="mr-2 text-sm font-semibold">{selected.size} selected</span>
          <button onClick={showInStore} disabled={busy} className="btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs disabled:opacity-50">
            <Eye size={14} /> Show in store
          </button>
          <button onClick={() => bulkStatus("DRAFT")} disabled={busy} className="btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs disabled:opacity-50">
            <EyeOff size={14} /> Hide from store
          </button>
          <button
            onClick={() => setConfirmDelete(items.filter((p) => selected.has(p.id)))}
            disabled={busy || !isOwner}
            title={isOwner ? undefined : "Only the owner can delete products"}
            className="inline-flex items-center gap-1.5 border border-danger/50 px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger/10 disabled:opacity-40"
          >
            <Trash2 size={14} /> Delete
          </button>
          <button onClick={() => setSelected(new Set())} className="ml-auto text-xs text-muted hover:text-fg">
            Clear selection
          </button>
        </div>
      )}

      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-raised/50 text-xs text-muted">
              <tr>
                <th className="w-10 py-3 pl-4">
                  <input type="checkbox" checked={allVisibleSelected} onChange={toggleVisible} aria-label="Select all on this page" className="accent-lime" />
                </th>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">In store</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map((p) => (
                <tr key={p.id} className={selected.has(p.id) ? "bg-lime/5" : "hover:bg-raised/40"}>
                  <td className="py-3 pl-4">
                    <input type="checkbox" checked={selected.has(p.id)} onChange={() => toggle(p.id)} aria-label={`Select ${p.name}`} className="accent-lime" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <ProductThumb product={p} />
                      <div className="min-w-0">
                        <Link href={`/products/${p.id}`} className="line-clamp-2 max-w-md font-medium hover:text-lime">
                          {p.name}
                        </Link>
                        <p className="mt-0.5 font-mono text-[11px] text-muted">
                          {p.sku} · {p.brand} · {categoryName.get(p.category) ?? p.category}
                          {p.condition !== "NEW" && <span className="ml-1 text-cyan">· {p.condition.replace("_", " ")}</span>}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono">
                    <span className="font-semibold">{formatPKR(p.price)}</span>
                    {p.compareAt && <span className="block text-xs text-muted line-through">{formatPKR(p.compareAt)}</span>}
                  </td>
                  <td className="px-4 py-3">
                    <StockCell product={p} onSave={saveStock} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Link href={`/products/${p.id}`} className="btn-ghost grid h-8 w-8 place-items-center" aria-label={`Edit ${p.name}`} title="Edit">
                        <Pencil size={14} />
                      </Link>
                      <a
                        href={`${STORE_URL}/product/${p.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-ghost grid h-8 w-8 place-items-center"
                        aria-label={`View ${p.name} in store`}
                        title={p.status === "DRAFT" ? "Hidden products aren't visible in the store" : "View in store"}
                      >
                        <ExternalLink size={14} />
                      </a>
                      <button
                        onClick={() => setConfirmDelete([p])}
                        disabled={!isOwner}
                        className="grid h-8 w-8 place-items-center border border-line text-muted hover:border-danger hover:text-danger disabled:opacity-40"
                        aria-label={`Delete ${p.name}`}
                        title={isOwner ? "Delete" : "Only the owner can delete products"}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!loading && filtered.length === 0 && (
          <EmptyState icon={<PackageSearch size={22} />} title="No products match">
            Try another tab, category or search.
          </EmptyState>
        )}

        {filtered.length > PAGE_SIZE && (
          <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm">
            <span className="text-muted">
              Showing {current * PAGE_SIZE + 1}–{Math.min(filtered.length, (current + 1) * PAGE_SIZE)} of {filtered.length}
            </span>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage(current - 1)} disabled={current === 0} className="btn-ghost inline-flex items-center gap-1 px-3 py-1.5 text-xs disabled:opacity-40">
                <ChevronLeft size={14} /> Previous
              </button>
              <span className="font-mono text-xs text-muted">{current + 1} / {pageCount}</span>
              <button onClick={() => setPage(current + 1)} disabled={current >= pageCount - 1} className="btn-ghost inline-flex items-center gap-1 px-3 py-1.5 text-xs disabled:opacity-40">
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete !== null}
        busy={busy}
        title={confirmDelete?.length === 1 ? "Delete this product?" : `Delete ${confirmDelete?.length ?? 0} products?`}
        message={
          <>
            {confirmDelete?.length === 1 ? <>“{confirmDelete[0].name}” will be removed</> : <>These products will be removed</>} from your catalog and the store.
            This can&apos;t be undone. To keep a product but stop selling it, use <b>Hide from store</b> instead.
          </>
        }
        confirmLabel="Delete"
        onConfirm={doDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </AdminShell>
  );
}
