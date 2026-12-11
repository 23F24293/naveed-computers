"use client";

/* eslint-disable @next/next/no-img-element -- previews are served by the storefront */
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, Trash2 } from "lucide-react";
import type { CategorySlug, Condition, Product } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { ConfirmDialog, STORE_URL, StockBadge, notifyStockChanged, statusForStock, useToast } from "@/components/ui";
import { adminFetch, getAdminUser, initialSeed } from "@/lib/adminApi";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const toast = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const isOwner = getAdminUser()?.role === "OWNER";

  useEffect(() => {
    adminFetch<{ items: Product[] }>("/admin/products")
      .then((d) => setProduct(d.items.find((p) => p.id === id || p.slug === id) ?? null))
      .catch((e) => toast(`Couldn't load the product: ${e instanceof Error ? e.message : "API unavailable"}`, "error"))
      .finally(() => setLoaded(true));
  }, [id, toast]);

  if (!product) {
    return (
      <AdminShell title="Edit product">
        <div className="panel p-8 text-muted">
          {loaded ? (
            <>
              Product not found. <Link href="/products" className="text-lime hover:underline">Back to products</Link>
            </>
          ) : (
            "Loading…"
          )}
        </div>
      </AdminShell>
    );
  }

  const set = <K extends keyof Product>(key: K, value: Product[K]) => setProduct({ ...product, [key]: value });
  const visible = product.status !== "DRAFT";

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const body = { ...product, status: visible ? statusForStock(product, product.stock) : ("DRAFT" as const), onSale: Boolean(product.compareAt && product.compareAt > product.price) };
    try {
      await adminFetch(`/admin/products/${product.id}`, { method: "PUT", body: JSON.stringify(body) });
      notifyStockChanged();
      toast(`Saved “${product.name}”.`);
      router.push("/products");
    } catch (err) {
      toast(`Couldn't save: ${err instanceof Error ? err.message : "API unavailable"}`, "error");
      setSaving(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await adminFetch(`/admin/products/${product.id}`, { method: "DELETE" });
      notifyStockChanged();
      toast(`Deleted “${product.name}”.`);
      router.push("/products");
    } catch (err) {
      toast(`Couldn't delete: ${err instanceof Error ? err.message : "API unavailable"}`, "error");
      setDeleting(false);
    }
  };

  return (
    <AdminShell
      title="Edit product"
      subtitle={`${product.sku} · ${product.brand}`}
      actions={
        <>
          <Link href="/products" className="btn-ghost inline-flex h-9 items-center gap-1.5 px-3 text-xs">
            <ArrowLeft size={14} /> Back
          </Link>
          <a href={`${STORE_URL}/product/${product.slug}`} target="_blank" rel="noopener noreferrer" className="btn-ghost inline-flex h-9 items-center gap-1.5 px-3 text-xs">
            <ExternalLink size={14} /> View in store
          </a>
        </>
      }
    >
      <form onSubmit={save} className="grid max-w-5xl gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          <section className="panel space-y-4 p-5">
            <h2 className="font-semibold">Details</h2>
            <Field label="Product name">
              <input required value={product.name} onChange={(e) => set("name", e.target.value)} className="field" />
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Category">
                <select value={product.category} onChange={(e) => set("category", e.target.value as CategorySlug)} className="field">
                  {initialSeed.categories.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Brand">
                <input value={product.brand} onChange={(e) => set("brand", e.target.value)} className="field" />
              </Field>
              <Field label="Condition">
                <select value={product.condition} onChange={(e) => set("condition", e.target.value as Condition)} className="field">
                  <option value="NEW">New</option>
                  <option value="USED">Used</option>
                  <option value="OPEN_BOX">Open box</option>
                </select>
              </Field>
            </div>
            <Field label="Warranty">
              <input value={product.warranty} onChange={(e) => set("warranty", e.target.value)} className="field" />
            </Field>
            <Field label="Description" hint="Shown on the product page. The first line is the short intro.">
              <textarea rows={8} value={product.description} onChange={(e) => set("description", e.target.value)} className="field leading-relaxed" />
            </Field>
          </section>

          <section className="panel space-y-4 p-5">
            <h2 className="font-semibold">Price & stock</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Price (Rs)">
                <input required type="number" min={0} value={product.price} onChange={(e) => set("price", Number(e.target.value))} className="field font-mono font-semibold" />
              </Field>
              <Field label="Old price (Rs)" hint="Optional. Shows a sale badge when higher than the price.">
                <input
                  type="number"
                  min={0}
                  value={product.compareAt ?? ""}
                  onChange={(e) => set("compareAt", e.target.value ? Number(e.target.value) : undefined)}
                  className="field font-mono"
                />
              </Field>
              <Field label="Units in stock">
                <input type="number" min={0} value={product.stock} onChange={(e) => set("stock", Math.max(0, Number(e.target.value)))} className="field font-mono" />
              </Field>
            </div>
            <StockBadge stock={product.stock} />
          </section>
        </div>

        <div className="space-y-6">
          <section className="panel p-5">
            <h2 className="font-semibold">Visibility</h2>
            <label className="mt-3 flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={visible}
                onChange={(e) => set("status", e.target.checked ? statusForStock({ status: "PUBLISHED" }, product.stock) : "DRAFT")}
                className="mt-1 accent-lime"
              />
              <span>
                <span className="block text-sm font-medium">Show in store</span>
                <span className="block text-xs text-muted">Untick to hide it from customers without deleting it.</span>
              </span>
            </label>
          </section>

          <section className="panel p-5">
            <h2 className="font-semibold">Photos</h2>
            {product.images && product.images.length > 0 ? (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {product.images.map((src, i) => (
                  <span key={src} className="relative grid aspect-square place-items-center border border-line bg-white p-1">
                    <img src={`${STORE_URL}${src}`} alt={`Photo ${i + 1}`} className="h-full w-full object-contain" />
                    {i === 0 && <span className="absolute left-0 top-0 bg-lime px-1 font-mono text-[9px] text-white">COVER</span>}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted">No photos yet.</p>
            )}
          </section>

          <div className="flex flex-col gap-2">
            <button type="submit" disabled={saving} className="btn-lime w-full py-3 text-sm disabled:opacity-60">
              {saving ? "Saving…" : "Save changes"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              disabled={!isOwner}
              title={isOwner ? undefined : "Only the owner can delete products"}
              className="inline-flex w-full items-center justify-center gap-2 border border-danger/50 py-2.5 text-sm font-semibold text-danger hover:bg-danger/10 disabled:opacity-40"
            >
              <Trash2 size={15} /> Delete product
            </button>
          </div>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        busy={deleting}
        title="Delete this product?"
        message={
          <>
            “{product.name}” will be removed from your catalog and the store. This can&apos;t be undone. To keep it but stop selling it, untick
            <b> Show in store</b> and save instead.
          </>
        }
        onConfirm={remove}
        onCancel={() => setConfirmOpen(false)}
      />
    </AdminShell>
  );
}
