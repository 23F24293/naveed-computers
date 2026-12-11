"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { CategorySlug, Condition, ProductStatus } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, initialSeed } from "@/lib/adminApi";
import { notifyStockChanged, useToast } from "@/components/ui";

export default function NewProductPage() {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("ASUS ROG");
  const [category, setCategory] = useState<CategorySlug>("graphics-cards");
  const [sku, setSku] = useState(`NC-${Date.now().toString().slice(-4)}`);
  const [price, setPrice] = useState(150000);
  const [compareAt, setCompareAt] = useState<string>("");
  const [stock, setStock] = useState(5);
  const [condition, setCondition] = useState<Condition>("NEW");
  const [status, setStatus] = useState<ProductStatus>("PUBLISHED");
  const [warranty, setWarranty] = useState("2 Years Official Local Warranty");
  const [highlights, setHighlights] = useState("Original Sealed Box, Official Warranty");
  const [description, setDescription] = useState("");
  const [specSocket, setSpecSocket] = useState("AM5");
  const [specTdp, setSpecTdp] = useState("120");
  const [specVram, setSpecVram] = useState("12GB GDDR7");
  const [specRamType, setSpecRamType] = useState<"DDR4" | "DDR5">("DDR5");
  const [specWattage, setSpecWattage] = useState("750");
  const [saving, setSaving] = useState(false);

  const cmpNum = compareAt ? Number(compareAt) : undefined;
  const off = cmpNum && cmpNum > price ? Math.round(((cmpNum - price) / cmpNum) * 100) : null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const specs: Record<string, string | number> = {};
    if (category === "processors" || category === "motherboards") specs.socket = specSocket;
    if (category === "motherboards" || category === "memory") specs.ramType = specRamType;
    if (category === "graphics-cards") {
      specs.vram = specVram;
      specs.tdp = Number(specTdp);
    }
    if (category === "processors") specs.tdp = Number(specTdp);
    if (category === "power-supplies") specs.wattage = Number(specWattage);

    try {
      await adminFetch("/admin/products", {
        method: "POST",
        body: JSON.stringify({
          name,
          brand,
          category,
          sku,
          price: Number(price),
          compareAt: cmpNum,
          stock: Number(stock),
          condition,
          status,
          warranty,
          highlights: highlights.split(",").map((s) => s.trim()).filter(Boolean),
          specs,
          description,
        }),
      });
      notifyStockChanged();
      toast(`Added “${name}”.`);
      router.push("/products");
    } catch (err) {
      toast(`Couldn't add the product: ${err instanceof Error ? err.message : "API unavailable"}`, "error");
      setSaving(false);
    }
  };

  return (
    <AdminShell title="Add New Product" subtitle="Category-specific specs power the PC Builder compatibility engine">
      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="panel space-y-4 p-6">
          <h2 className="font-display text-lg font-bold">Core Hardware Info</h2>
          <div>
            <label className="mb-1 block text-xs text-muted">Product Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. MSI GeForce RTX 5070 Gaming Trio" className="w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-sm outline-none focus:border-lime" />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-muted">Brand</label>
              <select value={brand} onChange={(e) => setBrand(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm outline-none focus:border-lime">
                {initialSeed.brands.map((b) => <option key={b.slug} value={b.name}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as CategorySlug)} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm outline-none focus:border-lime">
                {initialSeed.categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted">SKU</label>
              <input value={sku} onChange={(e) => setSku(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-sm outline-none focus:border-lime" />
            </div>
          </div>

          {/* Dynamic specs */}
          <div className="rounded-2xl border border-line bg-bg/60 p-4">
            <p className="mb-3 font-mono text-xs uppercase text-lime">Builder Compatibility Specs ({category})</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {(category === "processors" || category === "motherboards") && (
                <div>
                  <label className="mb-1 block text-xs text-muted">CPU Socket</label>
                  <select value={specSocket} onChange={(e) => setSpecSocket(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm">
                    <option value="AM4">AM4</option>
                    <option value="AM5">AM5</option>
                    <option value="LGA1700">LGA1700</option>
                    <option value="LGA1851">LGA1851</option>
                  </select>
                </div>
              )}
              {(category === "motherboards" || category === "memory") && (
                <div>
                  <label className="mb-1 block text-xs text-muted">Memory Type</label>
                  <select value={specRamType} onChange={(e) => setSpecRamType(e.target.value as "DDR4" | "DDR5")} className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm">
                    <option value="DDR5">DDR5</option>
                    <option value="DDR4">DDR4</option>
                  </select>
                </div>
              )}
              {(category === "graphics-cards" || category === "processors") && (
                <div>
                  <label className="mb-1 block text-xs text-muted">TDP (Watts)</label>
                  <input type="number" value={specTdp} onChange={(e) => setSpecTdp(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-mono text-sm" />
                </div>
              )}
              {category === "graphics-cards" && (
                <div>
                  <label className="mb-1 block text-xs text-muted">VRAM</label>
                  <input value={specVram} onChange={(e) => setSpecVram(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-mono text-sm" />
                </div>
              )}
              {category === "power-supplies" && (
                <div>
                  <label className="mb-1 block text-xs text-muted">PSU Wattage</label>
                  <input type="number" value={specWattage} onChange={(e) => setSpecWattage(e.target.value)} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-mono text-sm" />
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-muted">Highlights (comma separated)</label>
            <input value={highlights} onChange={(e) => setHighlights(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-sm outline-none focus:border-lime" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">Description</label>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-sm outline-none focus:border-lime" />
          </div>
        </div>

        <div className="space-y-5">
          <div className="panel space-y-4 p-6">
            <h2 className="font-display text-lg font-bold">Pricing & Stock (PKR)</h2>
            <div>
              <label className="mb-1 block text-xs text-muted">Selling Price (Whole PKR) *</label>
              <input type="number" required value={price} onChange={(e) => setPrice(Number(e.target.value))} className="w-full rounded-xl border border-line bg-bg px-4 py-2.5 font-mono text-lg font-bold text-lime outline-none focus:border-lime" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted">Compare-at Price (Optional for Sale Badge)</label>
              <input type="number" value={compareAt} onChange={(e) => setCompareAt(e.target.value)} placeholder="e.g. 165000" className="w-full rounded-xl border border-line bg-bg px-4 py-2.5 font-mono text-sm outline-none focus:border-lime" />
              {off && <span className="mt-2 inline-block rounded-full bg-lime px-3 py-0.5 font-mono text-xs font-bold text-black">Storefront badge: −{off}% OFF</span>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-muted">Stock Qty</label>
                <input type="number" value={stock} onChange={(e) => setStock(Number(e.target.value))} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted">Condition</label>
                <select value={condition} onChange={(e) => setCondition(e.target.value as Condition)} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm">
                  <option value="NEW">NEW</option>
                  <option value="OPEN_BOX">OPEN BOX</option>
                  <option value="USED">USED</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as ProductStatus)} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm">
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="DRAFT">DRAFT</option>
                <option value="OUT_OF_STOCK">OUT OF STOCK</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted">Warranty</label>
              <input value={warranty} onChange={(e) => setWarranty(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm" />
            </div>
            <button type="submit" disabled={saving} className="btn-lime w-full rounded-full py-3 text-sm font-semibold">
              {saving ? "Publishing..." : "Publish Product"}
            </button>
          </div>
        </div>
      </form>
    </AdminShell>
  );
}
