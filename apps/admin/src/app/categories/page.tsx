"use client";

import { useEffect, useState } from "react";
import type { Brand, Category } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, initialSeed } from "@/lib/adminApi";

export default function CategoriesBrandsPage() {
  const [categories, setCategories] = useState<Category[]>(initialSeed.categories);
  const [brands, setBrands] = useState<Brand[]>(initialSeed.brands);
  const [catName, setCatName] = useState("");
  const [catSlot, setCatSlot] = useState("");
  const [brandName, setBrandName] = useState("");

  useEffect(() => {
    adminFetch<{ categories: Category[]; brands: Brand[] }>("/admin/categories")
      .then((d) => {
        setCategories(d.categories);
        setBrands(d.brands);
      })
      .catch(() => {});
  }, []);

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const slug = catName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    try {
      const d = await adminFetch<{ categories: Category[] }>("/admin/categories", {
        method: "POST",
        body: JSON.stringify({ name: catName, slug, slotLabel: catSlot || "SLOT" }),
      });
      setCategories(d.categories);
    } catch {
      setCategories((prev) => [...prev, { name: catName, slug: slug as Category["slug"], slotLabel: catSlot || "SLOT", description: "" }]);
    }
    setCatName("");
    setCatSlot("");
  };

  const addBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) return;
    try {
      const d = await adminFetch<{ brands: Brand[] }>("/admin/brands", {
        method: "POST",
        body: JSON.stringify({ name: brandName }),
      });
      setBrands(d.brands);
    } catch {
      setBrands((prev) => [...prev, { slug: brandName.toLowerCase(), name: brandName.toUpperCase(), country: "Global", featured: true }]);
    }
    setBrandName("");
  };

  return (
    <AdminShell title="Categories & Brands" subtitle="Motherboard slots and hardware partner brands">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="panel p-6">
          <h2 className="font-display text-xl font-bold">Hardware Categories ({categories.length})</h2>
          <form onSubmit={addCategory} className="mt-4 flex gap-2">
            <input value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="New category name" className="flex-1 rounded-xl border border-line bg-bg px-3 py-2 text-sm" />
            <input value={catSlot} onChange={(e) => setCatSlot(e.target.value)} placeholder="Slot label" className="w-32 rounded-xl border border-line bg-bg px-3 py-2 font-mono text-xs" />
            <button type="submit" className="btn-lime rounded-full px-4 text-xs font-semibold">Add</button>
          </form>
          <ul className="mt-4 divide-y divide-line">
            {categories.map((c) => (
              <li key={c.slug} className="flex items-center justify-between py-2.5 text-sm">
                <span>{c.name}</span>
                <span className="font-mono text-xs text-lime">{c.slotLabel}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel p-6">
          <h2 className="font-display text-xl font-bold">Brands ({brands.length})</h2>
          <form onSubmit={addBrand} className="mt-4 flex gap-2">
            <input value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="Add brand (e.g. DEEPCOOL)" className="flex-1 rounded-xl border border-line bg-bg px-3 py-2 text-sm" />
            <button type="submit" className="btn-lime rounded-full px-4 text-xs font-semibold">Add</button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            {brands.map((b) => (
              <span key={b.slug} className="rounded-full border border-line bg-bg px-3.5 py-1.5 font-mono text-xs text-fg">
                {b.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
