"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { LayoutGrid, List, SlidersHorizontal, X } from "lucide-react";
import { initialSeed, type CategorySlug } from "@naveed/shared";
import { useStore } from "@/context/StoreContext";
import { formatPKR } from "@/lib/format";
import ProductCard from "./ProductCard";

export default function ShopCatalog({ initialCategory = "all", initialBrand = "" }: { initialCategory?: CategorySlug | "all"; initialBrand?: string }) {
  const { products } = useStore();
  const [category, setCategory] = useState<CategorySlug | "all">(initialCategory);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(initialBrand ? [initialBrand.toUpperCase()] : []);
  const [maxPrice, setMaxPrice] = useState(600_000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [condition, setCondition] = useState<"ALL" | "NEW" | "USED" | "OPEN_BOX">("ALL");
  const [sort, setSort] = useState<"featured" | "price-asc" | "price-desc" | "rating">("featured");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [mobileFilters, setMobileFilters] = useState(false);

  const allBrands = useMemo(() => Array.from(new Set(products.map((p) => p.brand))).sort(), [products]);

  const filtered = useMemo(() => {
    let list = products.filter((p) => p.status !== "DRAFT");
    if (category !== "all") list = list.filter((p) => p.category === category);
    if (selectedBrands.length > 0) list = list.filter((p) => selectedBrands.includes(p.brand.toUpperCase()));
    if (inStockOnly) list = list.filter((p) => p.stock > 0 && p.status !== "OUT_OF_STOCK");
    if (onSaleOnly) list = list.filter((p) => (p.compareAt && p.compareAt > p.price) || p.onSale);
    if (condition !== "ALL") list = list.filter((p) => p.condition === condition);
    list = list.filter((p) => p.price <= maxPrice);

    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, category, selectedBrands, maxPrice, inStockOnly, onSaleOnly, condition, sort]);

  const toggleBrand = (b: string) => {
    const key = b.toUpperCase();
    setSelectedBrands((prev) => (prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]));
  };

  const resetAll = () => {
    setCategory(initialCategory);
    setSelectedBrands([]);
    setMaxPrice(600_000);
    setInStockOnly(false);
    setOnSaleOnly(false);
    setCondition("ALL");
  };

  const activeCategoryMeta = initialSeed.categories.find((c) => c.slug === category);

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <p className="mb-3 font-mono text-xs uppercase tracking-widest text-lime">Category</p>
        <div className="flex flex-wrap gap-1.5 lg:flex-col">
          <button
            onClick={() => setCategory("all")}
            className={`rounded-xl px-3 py-2 text-left text-sm transition ${
              category === "all" ? "bg-lime font-semibold text-black" : "text-muted hover:bg-raised hover:text-fg"
            }`}
          >
            All Hardware ({products.length})
          </button>
          {initialSeed.categories.map((c) => (
            <button
              key={c.slug}
              onClick={() => setCategory(c.slug)}
              className={`flex items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                category === c.slug ? "bg-lime font-semibold text-black" : "text-muted hover:bg-raised hover:text-fg"
              }`}
            >
              <span>{c.name}</span>
              <span className="font-mono text-[11px] opacity-70">{products.filter((p) => p.category === c.slug).length}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="font-mono text-xs uppercase tracking-widest text-lime">Max Price</p>
          <span className="font-mono text-xs text-fg">{formatPKR(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={15_000}
          max={600_000}
          step={5_000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer accent-lime"
        />
      </div>

      <div>
        <p className="mb-3 font-mono text-xs uppercase tracking-widest text-lime">Brand</p>
        <div className="grid grid-cols-2 gap-2">
          {allBrands.map((b) => {
            const active = selectedBrands.includes(b.toUpperCase());
            return (
              <button
                key={b}
                onClick={() => toggleBrand(b)}
                className={`rounded-xl border px-2.5 py-1.5 font-mono text-xs transition ${
                  active ? "border-lime bg-lime/15 text-lime" : "border-line text-muted hover:border-lime/50 hover:text-fg"
                }`}
              >
                {b}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-3 font-mono text-xs uppercase tracking-widest text-lime">Condition</p>
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "NEW", "USED", "OPEN_BOX"] as const).map((cond) => (
            <button
              key={cond}
              onClick={() => setCondition(cond)}
              className={`rounded-full border px-3 py-1 font-mono text-xs transition ${
                condition === cond ? "border-lime bg-lime text-black font-semibold" : "border-line text-muted hover:border-lime"
              }`}
            >
              {cond.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 border-t border-line pt-4">
        <label className="flex cursor-pointer items-center justify-between text-sm">
          <span>In stock only</span>
          <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} className="h-4 w-4 accent-lime" />
        </label>
        <label className="flex cursor-pointer items-center justify-between text-sm">
          <span>On sale / Deals</span>
          <input type="checkbox" checked={onSaleOnly} onChange={(e) => setOnSaleOnly(e.target.checked)} className="h-4 w-4 accent-lime" />
        </label>
      </div>

      <button onClick={resetAll} className="w-full rounded-full border border-line py-2.5 text-xs font-semibold text-muted hover:border-lime hover:text-lime">
        Reset filters
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-5">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">
            {activeCategoryMeta ? activeCategoryMeta.slotLabel : "HARDWARE CATALOG"}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-[42px]">
            {activeCategoryMeta ? activeCategoryMeta.name : "All Gaming Hardware"}
          </h1>
          <p className="mt-2 text-muted">
            {activeCategoryMeta
              ? activeCategoryMeta.description
              : "100% original components tested and backed by official warranty across Pakistan."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setMobileFilters(true)}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium lg:hidden"
          >
            <SlidersHorizontal size={15} className="text-lime" aria-hidden="true" /> Filters
          </button>
          <select
            aria-label="Sort products"
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="min-h-10 rounded-full border border-line bg-surface px-4 font-mono text-xs text-fg outline-none focus:border-lime"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
          <div className="hidden rounded-full border border-line bg-surface p-1 sm:flex">
            <button
              onClick={() => setLayout("grid")}
              aria-label="Grid view"
              className={`grid h-8 w-8 place-items-center rounded-full ${layout === "grid" ? "bg-lime text-black" : "text-muted"}`}
            >
              <LayoutGrid size={15} aria-hidden="true" />
            </button>
            <button
              onClick={() => setLayout("list")}
              aria-label="List view"
              className={`grid h-8 w-8 place-items-center rounded-full ${layout === "list" ? "bg-lime text-black" : "text-muted"}`}
            >
              <List size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Category quick breadcrumbs */}
      <div className="mb-6 flex items-center justify-between text-xs text-muted">
        <p className="font-mono">
          Showing <span className="text-lime">{filtered.length}</span> products
        </p>
        <Link href="/builder" className="font-mono text-lime hover:underline">
          Need compatibility check? Open PC Builder →
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden h-fit rounded-3xl border border-line bg-surface/90 p-5 lg:block">{filterPanel}</aside>

        <div>
          {filtered.length === 0 ? (
            <div className="glow-card p-12 text-center">
              <p className="font-display text-2xl font-bold">No matching parts found</p>
              <p className="mt-2 text-muted">Try widening your price range or clearing filters.</p>
              <button onClick={resetAll} className="btn-lime mt-6 rounded-full px-6 py-3 text-sm font-semibold">
                Clear all filters
              </button>
            </div>
          ) : (
            <div className={layout === "grid" ? "grid gap-5 sm:grid-cols-2 xl:grid-cols-3" : "space-y-4"}>
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} layout={layout} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile bottom filter sheet */}
      {mobileFilters && (
        <div className="fixed inset-0 z-50 flex items-end lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setMobileFilters(false)} />
          <div className="relative z-10 max-h-[82vh] w-full overflow-y-auto rounded-t-3xl border-t border-lime/40 bg-bg p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Filter Hardware</h2>
              <button onClick={() => setMobileFilters(false)} className="grid h-9 w-9 place-items-center rounded-full border border-line">
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            {filterPanel}
            <button onClick={() => setMobileFilters(false)} className="btn-lime mt-6 w-full rounded-full py-3 font-semibold">
              Show {filtered.length} results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
