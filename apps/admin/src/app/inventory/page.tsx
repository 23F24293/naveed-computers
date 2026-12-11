"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, EyeOff, PackageCheck, Trash2 } from "lucide-react";
import type { Product } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import {
  ConfirmDialog,
  EmptyState,
  LOW_STOCK_THRESHOLD,
  ProductThumb,
  StockBadge,
  notifyStockChanged,
  statusForStock,
  stockLevel,
  useToast,
} from "@/components/ui";
import { adminFetch, formatPKR, getAdminUser } from "@/lib/adminApi";

/** One alert row: type how many units arrived and press "Add". */
function AlertRow({
  product,
  onRestock,
  onHide,
  onDelete,
  canDelete,
}: {
  product: Product;
  onRestock: (p: Product, add: number) => Promise<void>;
  onHide: (p: Product) => Promise<void>;
  onDelete: (p: Product) => void;
  canDelete: boolean;
}) {
  const [add, setAdd] = useState("10");
  const [busy, setBusy] = useState(false);

  const restock = async () => {
    const n = Math.floor(Number(add));
    if (!Number.isFinite(n) || n <= 0) return;
    setBusy(true);
    await onRestock(product, n);
    setBusy(false);
  };

  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3">
      <ProductThumb product={product} />
      <div className="min-w-0 flex-1">
        <Link href={`/products/${product.id}`} className="line-clamp-1 font-medium hover:text-lime">
          {product.name}
        </Link>
        <p className="font-mono text-[11px] text-muted">
          {product.sku} · {formatPKR(product.price)}
        </p>
      </div>
      <StockBadge stock={product.stock} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          restock();
        }}
        className="flex items-center"
      >
        <label className="sr-only" htmlFor={`add-${product.id}`}>Units to add for {product.name}</label>
        <input
          id={`add-${product.id}`}
          type="number"
          min={1}
          value={add}
          onChange={(e) => setAdd(e.target.value)}
          className="field w-20 py-1.5 text-center font-mono"
        />
        <button type="submit" disabled={busy} className="btn-lime whitespace-nowrap px-3 py-[7px] text-xs disabled:opacity-60">
          {busy ? "Saving…" : "+ Add stock"}
        </button>
      </form>
      <div className="flex gap-1">
        <button onClick={() => onHide(product)} className="btn-ghost grid h-8 w-8 place-items-center" title="Hide from store" aria-label={`Hide ${product.name} from store`}>
          <EyeOff size={14} />
        </button>
        <button
          onClick={() => onDelete(product)}
          disabled={!canDelete}
          className="grid h-8 w-8 place-items-center border border-line text-muted hover:border-danger hover:text-danger disabled:opacity-40"
          title={canDelete ? "Delete product" : "Only the owner can delete products"}
          aria-label={`Delete ${product.name}`}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </li>
  );
}

export default function InventoryPage() {
  const toast = useToast();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const canDelete = getAdminUser()?.role === "OWNER";

  useEffect(() => {
    adminFetch<{ items: Product[] }>("/admin/products")
      .then((d) => setItems(d.items))
      .catch((e) => toast(`Couldn't load products: ${e instanceof Error ? e.message : "API unavailable"}`, "error"))
      .finally(() => setLoading(false));
  }, [toast]);

  // Only products that are for sale need stock attention; lowest stock first.
  const { out, low } = useMemo(() => {
    const forSale = items.filter((p) => p.status !== "DRAFT").sort((a, b) => a.stock - b.stock);
    return { out: forSale.filter((p) => stockLevel(p) === "out"), low: forSale.filter((p) => stockLevel(p) === "low") };
  }, [items]);

  const replace = (p: Product) => setItems((prev) => prev.map((x) => (x.id === p.id ? p : x)));

  const restock = async (p: Product, add: number) => {
    const stock = p.stock + add;
    try {
      const { product } = await adminFetch<{ product: Product }>(`/admin/products/${p.id}`, {
        method: "PUT",
        body: JSON.stringify({ stock, status: statusForStock(p, stock) }),
      });
      replace(product);
      notifyStockChanged();
      toast(`Added ${add} to “${p.name}” (now ${stock}).`);
    } catch (e) {
      toast(`Couldn't save: ${e instanceof Error ? e.message : "API unavailable"}`, "error");
    }
  };

  const hide = async (p: Product) => {
    try {
      const { product } = await adminFetch<{ product: Product }>(`/admin/products/${p.id}`, {
        method: "PUT",
        body: JSON.stringify({ status: "DRAFT" }),
      });
      replace(product);
      notifyStockChanged();
      toast(`“${p.name}” is hidden from the store. Find it under Products → Hidden.`, "info");
    } catch (e) {
      toast(`Couldn't hide: ${e instanceof Error ? e.message : "API unavailable"}`, "error");
    }
  };

  const doDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await adminFetch(`/admin/products/${toDelete.id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((x) => x.id !== toDelete.id));
      notifyStockChanged();
      toast(`Deleted “${toDelete.name}”.`);
      setToDelete(null);
    } catch (e) {
      toast(`Couldn't delete: ${e instanceof Error ? e.message : "API unavailable"}`, "error");
    } finally {
      setDeleting(false);
    }
  };

  const section = (title: string, hint: string, tone: string, list: Product[]) => (
    <section className="panel">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-4 py-3">
        <h2 className="font-semibold">
          {title} <span className={`ml-1 font-mono text-sm ${tone}`}>{list.length}</span>
        </h2>
        <p className="text-xs text-muted">{hint}</p>
      </div>
      {list.length === 0 ? (
        <EmptyState icon={<CheckCircle2 size={22} className="text-ok" />} title="Nothing here" />
      ) : (
        <ul className="divide-y divide-line">
          {list.slice(0, 100).map((p) => (
            <AlertRow key={p.id} product={p} onRestock={restock} onHide={hide} onDelete={setToDelete} canDelete={canDelete} />
          ))}
          {list.length > 100 && (
            <li className="px-4 py-3 text-sm text-muted">
              Showing the first 100.{" "}
              <Link href={`/products?tab=${list === out ? "out" : "low"}`} className="text-lime hover:underline">
                See all {list.length} on the Products page →
              </Link>
            </li>
          )}
        </ul>
      )}
    </section>
  );

  return (
    <AdminShell title="Stock alerts" subtitle={`Products that are sold out or have ${LOW_STOCK_THRESHOLD} or fewer left`}>
      {loading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : out.length === 0 && low.length === 0 ? (
        <div className="panel">
          <EmptyState icon={<PackageCheck size={22} className="text-ok" />} title="All stocked up">
            No product is sold out or running low. You&apos;ll see a reminder here and at the top of every page when that changes.
          </EmptyState>
        </div>
      ) : (
        <div className="space-y-6">
          {section("Out of stock", "Customers can't order these. Add stock or hide them.", "text-danger", out)}
          {section("Running low", `${LOW_STOCK_THRESHOLD} or fewer left. Reorder soon.`, "text-warn", low)}
        </div>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        busy={deleting}
        title="Delete this product?"
        message={
          <>
            “{toDelete?.name}” will be removed from your catalog and the store. This can&apos;t be undone. To stop selling it but keep it, use
            <b> Hide from store</b> instead.
          </>
        }
        onConfirm={doDelete}
        onCancel={() => setToDelete(null)}
      />
    </AdminShell>
  );
}
