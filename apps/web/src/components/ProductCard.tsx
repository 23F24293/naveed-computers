"use client";

import Link from "next/link";
import { GitCompareArrows, Heart, ShoppingCart } from "lucide-react";
import type { Product } from "@naveed/shared";
import { discountPercent, formatLac, formatPKR } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import { ProductImage } from "./ProductImage";
import { GlowCard } from "./ui";

export default function ProductCard({
  product,
  layout = "grid",
}: {
  product: Product;
  layout?: "grid" | "list";
}) {
  const { addToCart, toggleWishlist, wishlist, toggleCompare, compare } = useStore();
  const off = discountPercent(product.price, product.compareAt);
  const inStock = product.stock > 0 && product.status !== "OUT_OF_STOCK";
  const wishlisted = wishlist.includes(product.slug);
  const compared = compare.includes(product.slug);

  const handleAdd = () => {
    addToCart({
      itemType: "product",
      slug: product.slug,
      title: product.name,
      subtitle: product.brand,
      category: product.category,
      price: product.price,
    });
  };

  if (layout === "list") {
    return (
      <GlowCard className="flex flex-col gap-5 p-4 sm:flex-row sm:items-center">
        <Link
          href={`/product/${product.slug}`}
          className="relative grid h-36 w-full shrink-0 place-items-center rounded-2xl bg-gradient-to-b from-raised to-bg p-4 sm:w-48"
        >
          <ProductImage
            product={product}
            className="transition-transform duration-300 group-hover:scale-105"
            artClassName="h-24 w-36 transition-transform duration-300 group-hover:scale-105"
          />
          {off && (
            <span className="absolute left-3 top-3 rounded-full bg-lime px-2.5 py-0.5 font-mono text-[11px] font-bold text-black">
              −{off}%
            </span>
          )}
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-lime">{product.brand}</span>
            {product.condition !== "NEW" && (
              <span className="rounded-full border border-cyan/40 bg-cyan/10 px-2 py-0.5 font-mono text-[10px] text-cyan">
                {product.condition}
              </span>
            )}
          </div>
          <Link href={`/product/${product.slug}`} className="mt-1 block font-display text-xl font-bold hover:text-lime">
            {product.name}
          </Link>
          <p className="mt-1 font-mono text-xs text-muted">{product.highlights.join(" · ")}</p>
          <p className="mt-2 text-xs text-muted">{product.warranty}</p>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
          <div className="sm:text-right">
            <p className="font-mono text-xl font-bold text-fg">{formatPKR(product.price)}</p>
            <p className="font-mono text-xs text-muted">
              {formatLac(product.price)}
              {product.compareAt && <span className="ml-2 line-through">{formatPKR(product.compareAt)}</span>}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleAdd}
              disabled={!inStock}
              className="btn-lime inline-flex min-h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ShoppingCart size={15} aria-hidden="true" />
              {inStock ? "Add to Cart" : "Out of Stock"}
            </button>
            <button
              onClick={() => toggleWishlist(product.slug)}
              aria-label={`Save ${product.name} to wishlist`}
              className={`grid h-10 w-10 place-items-center rounded-full border transition ${
                wishlisted ? "border-lime bg-lime/15 text-lime" : "border-line text-muted hover:border-lime hover:text-lime"
              }`}
            >
              <Heart size={15} fill={wishlisted ? "currentColor" : "none"} aria-hidden="true" />
            </button>
            <button
              onClick={() => toggleCompare(product.slug)}
              aria-label={`Compare ${product.name}`}
              className={`grid h-10 w-10 place-items-center rounded-full border transition ${
                compared ? "border-lime bg-lime/15 text-lime" : "border-line text-muted hover:border-lime hover:text-lime"
              }`}
            >
              <GitCompareArrows size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </GlowCard>
    );
  }

  return (
    <GlowCard className="group flex h-full flex-col p-4">
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-2xl bg-gradient-to-b from-raised to-bg p-4">
        <div className="absolute h-20 w-20 rounded-full bg-lime/15 blur-2xl transition group-hover:bg-lime/30" aria-hidden="true" />
        <Link href={`/product/${product.slug}`} className="relative grid h-full w-full place-items-center">
          <ProductImage
            product={product}
            className="transition-transform duration-500 group-hover:scale-105"
            artClassName="h-28 w-44 transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        {off && (
          <span className="absolute left-3 top-3 rounded-full bg-lime px-2.5 py-1 font-mono text-[11px] font-bold text-white shadow-[0_0_16px_#7c5cff]">
            −{off}%
          </span>
        )}
        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          <button
            onClick={() => toggleWishlist(product.slug)}
            aria-label={`Save ${product.name} to wishlist`}
            className={`grid h-8 w-8 place-items-center rounded-full border backdrop-blur transition ${
              wishlisted ? "border-lime bg-lime text-black" : "border-line bg-bg/70 text-muted hover:border-lime hover:text-lime"
            }`}
          >
            <Heart size={14} fill={wishlisted ? "currentColor" : "none"} aria-hidden="true" />
          </button>
          <button
            onClick={() => toggleCompare(product.slug)}
            aria-label={`Compare ${product.name}`}
            className={`grid h-8 w-8 place-items-center rounded-full border backdrop-blur transition ${
              compared ? "border-lime bg-lime text-black" : "border-line bg-bg/70 text-muted hover:border-lime hover:text-lime"
            }`}
          >
            <GitCompareArrows size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-lime">{product.brand}</span>
        {product.condition !== "NEW" && (
          <span className="rounded-full border border-cyan/40 bg-cyan/10 px-2 py-0.5 font-mono text-[10px] text-cyan">
            {product.condition}
          </span>
        )}
      </div>

      <Link href={`/product/${product.slug}`} className="mt-1 font-display text-lg font-semibold leading-snug transition hover:text-lime">
        {product.name}
      </Link>
      <p className="mt-1 font-mono text-xs text-muted">{product.highlights.slice(0, 2).join(" · ")}</p>

      <p className={`mt-2.5 flex items-center gap-1.5 text-xs ${inStock ? "text-lime" : "text-muted"}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${inStock ? "bg-lime" : "bg-muted"}`} />
        {inStock ? `In stock (${product.stock})` : "Out of stock"}
      </p>

      <div className="mt-auto pt-4">
        <div className="flex items-baseline gap-2">
          <p className="font-mono text-lg font-bold">{formatPKR(product.price)}</p>
          {product.compareAt && <span className="font-mono text-xs text-muted line-through">{formatPKR(product.compareAt)}</span>}
        </div>
        <button
          onClick={handleAdd}
          disabled={!inStock}
          className="btn-lime mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ShoppingCart size={16} aria-hidden="true" /> {inStock ? "Add to Cart" : "Out of Stock"}
        </button>
      </div>
    </GlowCard>
  );
}
