"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Product, ProductStatus } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, initialSeed } from "@/lib/adminApi";

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(
    () => initialSeed.products.find((p) => p.id === id || p.slug === id) ?? null
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminFetch<{ items: Product[] }>("/admin/products")
      .then((d) => {
        const found = d.items.find((p) => p.id === id || p.slug === id);
        if (found) setProduct(found);
      })
      .catch(() => {});
  }, [id]);

  if (!product) {
    return (
      <AdminShell title="Edit Product">
        <div className="panel p-8 text-muted">Product not found.</div>
      </AdminShell>
    );
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminFetch(`/admin/products/${product.id}`, {
        method: "PUT",
        body: JSON.stringify(product),
      });
    } catch {
      // local fallback
    }
    setSaving(false);
    router.push("/products");
  };

  return (
    <AdminShell title={`Edit · ${product.name}`} subtitle={`SKU ${product.sku}`}>
      <form onSubmit={handleUpdate} className="panel max-w-3xl space-y-4 p-6">
        <div>
          <label className="mb-1 block text-xs text-muted">Product Name</label>
          <input value={product.name} onChange={(e) => setProduct({ ...product, name: e.target.value })} className="w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-sm" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-muted">Price (PKR)</label>
            <input type="number" value={product.price} onChange={(e) => setProduct({ ...product, price: Number(e.target.value) })} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-sm font-bold text-lime" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">Compare At</label>
            <input type="number" value={product.compareAt ?? ""} onChange={(e) => setProduct({ ...product, compareAt: e.target.value ? Number(e.target.value) : undefined })} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">Stock</label>
            <input type="number" value={product.stock} onChange={(e) => setProduct({ ...product, stock: Number(e.target.value) })} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-sm" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-muted">Status</label>
            <select value={product.status} onChange={(e) => setProduct({ ...product, status: e.target.value as ProductStatus })} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm">
              <option value="PUBLISHED">PUBLISHED</option>
              <option value="DRAFT">DRAFT</option>
              <option value="OUT_OF_STOCK">OUT OF STOCK</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">Warranty</label>
            <input value={product.warranty} onChange={(e) => setProduct({ ...product, warranty: e.target.value })} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm" />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">Description</label>
          <textarea rows={3} value={product.description} onChange={(e) => setProduct({ ...product, description: e.target.value })} className="w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-sm" />
        </div>
        <button type="submit" disabled={saving} className="btn-lime rounded-full px-8 py-3 text-sm font-semibold">
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </AdminShell>
  );
}
