"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Check,
  GitCompareArrows,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from "lucide-react";
import { initialSeed, type Product, type Review } from "@naveed/shared";
import { useStore } from "@/context/StoreContext";
import { API_BASE } from "@/lib/api";
import { discountPercent, formatLac, formatPKR, whatsappLink } from "@/lib/format";
import ProductCard from "./ProductCard";
import { ProductImage } from "./ProductImage";
import { GlowCard } from "./ui";

export default function ProductDetailClient({
  product,
  initialReviews,
  related,
}: {
  product: Product;
  initialReviews: Review[];
  related: Product[];
}) {
  const { addToCart, toggleWishlist, wishlist, toggleCompare, compare, builds, showToast } = useStore();
  const [qty, setQty] = useState(1);
  const [city, setCity] = useState(initialSeed.cities[0].city);
  const [tab, setTab] = useState<"overview" | "specs" | "warranty" | "reviews">("specs");
  const [activeImage, setActiveImage] = useState(0);
  const images = product.images ?? [];
  const intro = product.description.split("\n")[0];
  const hasFullDescription = product.description.trim() !== intro.trim();
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [revName, setRevName] = useState("");
  const [revCity, setRevCity] = useState("Peshawar");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");

  const off = discountPercent(product.price, product.compareAt);
  const inStock = product.stock > 0 && product.status !== "OUT_OF_STOCK";
  const wishlisted = wishlist.includes(product.slug);
  const compared = compare.includes(product.slug);
  const cityMeta = initialSeed.cities.find((c) => c.city === city) ?? initialSeed.cities[0];

  const compatibleBuilds = useMemo(
    () =>
      builds.filter(
        (b) =>
          b.gpu.toLowerCase().includes(product.name.split(" ").slice(-2)[0].toLowerCase()) ||
          b.cpu.toLowerCase().includes(product.name.split(" ").slice(-1)[0].toLowerCase())
      ),
    [builds, product.name]
  );

  const handleAdd = () => {
    addToCart(
      {
        itemType: "product",
        slug: product.slug,
        title: product.name,
        subtitle: product.brand,
        category: product.category,
        price: product.price,
      },
      qty
    );
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: product.slug,
          targetName: product.name,
          author: revName,
          city: revCity,
          rating: revRating,
          comment: revComment,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setReviews((prev) => [{ ...data.review, status: "APPROVED" }, ...prev]);
      }
    } catch {
      setReviews((prev) => [
        {
          id: `rev-${Date.now()}`,
          target: product.slug,
          targetName: product.name,
          author: revName,
          city: revCity,
          rating: revRating,
          comment: revComment,
          verified: false,
          status: "APPROVED",
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ]);
    }
    setRevName("");
    setRevComment("");
    showToast("Review submitted — thank you!");
  };

  return (
    <div className="mx-auto max-w-7xl px-5">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
        <Link href="/" className="hover:text-lime">Home</Link>
        <span>/</span>
        <Link href={`/shop/${product.category}`} className="capitalize hover:text-lime">
          {product.category.replace("-", " ")}
        </Link>
        <span>/</span>
        <span className="text-fg">{product.name}</span>
      </nav>

      {/* Main grid */}
      <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr]">
        {/* Visual showcase */}
        <div>
        <div className="glow-card relative grid aspect-[4/3] place-items-center overflow-hidden p-8">
          <div className="absolute inset-0 circuit-bg opacity-60" aria-hidden="true" />
          <div className="absolute h-56 w-56 rounded-full bg-lime/20 blur-3xl animate-breathe" aria-hidden="true" />
          <div className="relative grid h-full w-full place-items-center">
            <ProductImage
              product={product}
              src={images[activeImage]}
              eager
              artClassName="relative h-64 w-80 max-w-full"
            />
          </div>
          <div className="absolute left-5 top-5 flex gap-2">
            <span className="rounded-full border border-line bg-bg/85 px-3 py-1 font-mono text-xs text-muted backdrop-blur">
              SKU: {product.sku}
            </span>
            {product.condition !== "NEW" && (
              <span className="rounded-full border border-cyan/50 bg-cyan/15 px-3 py-1 font-mono text-xs text-cyan">
                {product.condition}
              </span>
            )}
          </div>
          {off && (
            <span className="absolute right-5 top-5 rounded-full bg-lime px-3.5 py-1.5 font-mono text-xs font-bold text-white shadow-[0_0_20px_#7c5cff]">
              SAVE {off}%
            </span>
          )}
        </div>
        {images.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Product photos">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setActiveImage(i)}
                aria-label={`Show photo ${i + 1} of ${images.length}`}
                aria-pressed={i === activeImage}
                className={`grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border bg-surface p-1.5 transition ${
                  i === activeImage ? "border-lime" : "border-line hover:border-lime/60"
                }`}
              >
                <ProductImage product={product} src={src} />
              </button>
            ))}
          </div>
        )}
        </div>

        {/* Purchase details */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-lime">{product.brand}</span>
            {reviews.length + product.reviewCount > 0 && (
              <span className="inline-flex items-center gap-1 font-mono text-xs text-lime">
                <Star size={14} fill="currentColor" aria-hidden="true" /> {product.rating.toFixed(1)} ({reviews.length + product.reviewCount} reviews)
              </span>
            )}
          </div>

          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">{product.name}</h1>
          <p className="mt-3 text-muted">{intro}</p>
          {hasFullDescription && (
            <button type="button" onClick={() => setTab("overview")} className="mt-1 font-mono text-xs text-lime hover:underline">
              Read full description ↓
            </button>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {product.highlights.map((h) => (
              <span key={h} className="rounded-full border border-line bg-surface px-3 py-1 font-mono text-xs text-fg">
                {h}
              </span>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-line bg-surface/90 p-5">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-mono text-4xl font-bold text-lime [text-shadow:0_0_24px_rgb(124_92_255/0.35)]">
                {formatPKR(product.price)}
              </span>
              <span className="font-mono text-sm text-muted">({formatLac(product.price)})</span>
              {product.compareAt && (
                <span className="font-mono text-base text-muted line-through">{formatPKR(product.compareAt)}</span>
              )}
            </div>

            <p className={`mt-3 flex items-center gap-2 text-sm ${inStock ? "text-lime" : "text-muted"}`}>
              <span className={`h-2 w-2 rounded-full ${inStock ? "bg-lime animate-pulse" : "bg-muted"}`} />
              {inStock ? `In stock (${product.stock} units) · Ships today before 3 PM` : "Currently out of stock — message on WhatsApp to reserve"}
            </p>

            {/* City delivery estimator */}
            <div className="mt-4 grid gap-3 rounded-xl border border-line bg-bg/70 p-3.5 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 text-xs">
                <Truck size={16} className="shrink-0 text-lime" aria-hidden="true" />
                <div>
                  <label htmlFor="city-eta" className="block text-muted">Delivery estimate to</label>
                  <select
                    id="city-eta"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-0.5 bg-transparent font-mono font-semibold text-fg outline-none"
                  >
                    {initialSeed.cities.map((c) => (
                      <option key={c.id} value={c.city} className="bg-bg">
                        {c.city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="font-mono text-xs sm:text-right">
                <p className="text-lime">{cityMeta.eta}</p>
                <p className="text-muted">
                  {product.price >= 250_000 || cityMeta.fee === 0 ? "Free delivery" : `Fee: ${formatPKR(cityMeta.fee)}`} · COD available
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={15} className="text-lime" aria-hidden="true" /> {product.warranty}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck size={15} className="text-lime" aria-hidden="true" /> 100% Original Sealed
              </span>
            </div>

            {/* Qty + CTAs */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex min-h-12 items-center rounded-full border border-line bg-bg px-2">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="grid h-9 w-9 place-items-center text-muted hover:text-lime"
                >
                  <Minus size={15} aria-hidden="true" />
                </button>
                <span className="w-8 text-center font-mono text-sm font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  aria-label="Increase quantity"
                  className="grid h-9 w-9 place-items-center text-muted hover:text-lime"
                >
                  <Plus size={15} aria-hidden="true" />
                </button>
              </div>

              <button
                onClick={handleAdd}
                disabled={!inStock}
                className="btn-lime flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ShoppingCart size={18} aria-hidden="true" /> {inStock ? "Add to Cart" : "Out of Stock"}
              </button>

              <button
                onClick={() => toggleWishlist(product.slug)}
                aria-label="Save to wishlist"
                className={`grid h-12 w-12 place-items-center rounded-full border transition ${
                  wishlisted ? "border-lime bg-lime/15 text-lime" : "border-line hover:border-lime hover:text-lime"
                }`}
              >
                <Heart size={18} fill={wishlisted ? "currentColor" : "none"} aria-hidden="true" />
              </button>
              <button
                onClick={() => toggleCompare(product.slug)}
                aria-label="Compare product"
                className={`grid h-12 w-12 place-items-center rounded-full border transition ${
                  compared ? "border-lime bg-lime/15 text-lime" : "border-line hover:border-lime hover:text-lime"
                }`}
              >
                <GitCompareArrows size={18} aria-hidden="true" />
              </button>
            </div>

            <a
              href={whatsappLink(`Hi Naveed Computers, I want to ask about ${product.name} (${formatPKR(product.price)}).`)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-line text-sm font-semibold transition hover:border-lime hover:text-lime"
            >
              <MessageCircle size={16} className="text-lime" aria-hidden="true" /> Ask on WhatsApp about this item
            </a>
          </div>
        </div>
      </div>

      {/* Tabs: Specs / Warranty / Reviews */}
      <div className="mt-16">
        <div className="inline-flex rounded-full border border-line bg-surface p-1" role="tablist">
          {((hasFullDescription ? ["overview", "specs", "warranty", "reviews"] : ["specs", "warranty", "reviews"]) as (typeof tab)[]).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`min-h-10 rounded-full px-6 font-mono text-xs font-semibold uppercase tracking-wider transition ${
                tab === t ? "bg-lime text-black" : "text-muted hover:text-fg"
              }`}
            >
              {t === "reviews" ? `Reviews (${reviews.length})` : t}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-3xl border border-line bg-surface p-6 sm:p-8">
          {tab === "overview" && (
            <p className="max-w-3xl whitespace-pre-line text-sm leading-relaxed text-muted">{product.description}</p>
          )}

          {tab === "specs" && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(product.specs).map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-line bg-bg/60 p-4">
                  <p className="font-mono text-[11px] uppercase tracking-widest text-muted">{k}</p>
                  <p className="mt-1 font-mono text-base font-semibold text-fg">{String(v)}</p>
                </div>
              ))}
              <div className="rounded-2xl border border-line bg-bg/60 p-4">
                <p className="font-mono text-[11px] uppercase tracking-widest text-muted">Condition</p>
                <p className="mt-1 font-mono text-base font-semibold text-lime">{product.condition}</p>
              </div>
            </div>
          )}

          {tab === "warranty" && (
            <div className="space-y-4 text-sm text-muted">
              <p className="font-display text-xl font-bold text-fg">{product.warranty}</p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2"><Check size={16} className="text-lime" /> 100% original distributor seal verified before dispatch.</li>
                <li className="flex items-center gap-2"><Check size={16} className="text-lime" /> DOA replacement support within 7 days of delivery.</li>
                <li className="flex items-center gap-2"><Check size={16} className="text-lime" /> Full invoice & serial number logged with Naveed Computers for easy RMA claims.</li>
              </ul>
            </div>
          )}

          {tab === "reviews" && (
            <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-muted">No reviews on this product yet. Be the first to review after your build!</p>
                ) : (
                  reviews.map((r) => (
                    <div key={r.id} className="rounded-2xl border border-line bg-bg/60 p-5">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold">
                          {r.author} <span className="font-mono text-xs text-muted">· {r.city}</span>
                        </p>
                        <span className="font-mono text-xs text-lime">{"★".repeat(r.rating)}</span>
                      </div>
                      <p className="mt-2 text-sm text-muted">{r.comment}</p>
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={submitReview} className="space-y-3 rounded-2xl border border-line bg-bg/60 p-5">
                <p className="font-display text-lg font-bold">Leave a review</p>
                <input
                  required
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-lime"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={revCity}
                    onChange={(e) => setRevCity(e.target.value)}
                    placeholder="City"
                    className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-lime"
                  />
                  <select
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-lime"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>{n} Stars</option>
                    ))}
                  </select>
                </div>
                <textarea
                  required
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Share build quality, temps, or delivery feedback..."
                  className="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-lime"
                />
                <button type="submit" className="btn-lime w-full rounded-full py-2.5 text-sm font-semibold">
                  Submit Review
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Compatible prebuilt rigs */}
      {compatibleBuilds.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl font-bold">Featured in these ready builds</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {compatibleBuilds.map((b) => (
              <GlowCard key={b.slug} className="flex items-center justify-between p-5">
                <div>
                  <p className="font-mono text-xs text-lime">{b.tier}</p>
                  <p className="font-display text-xl font-bold italic">{b.name}</p>
                  <p className="mt-1 font-mono text-xs text-muted">{b.cpu} · {b.gpu}</p>
                </div>
                <Link href={`/builds/${b.slug}`} className="btn-lime rounded-full px-5 py-2.5 text-xs font-semibold">
                  {formatPKR(b.price)} →
                </Link>
              </GlowCard>
            ))}
          </div>
        </section>
      )}

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl font-bold">You may also like</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile sticky Add to Cart */}
      <div className="fixed inset-x-0 bottom-14 z-30 flex items-center justify-between gap-4 border-t border-line bg-bg/95 px-4 py-2.5 backdrop-blur-xl lg:hidden">
        <div>
          <p className="font-mono text-sm font-bold text-lime">{formatPKR(product.price)}</p>
          <p className="font-mono text-[10px] text-muted">{inStock ? "In Stock · COD" : "Out of stock"}</p>
        </div>
        <button
          onClick={handleAdd}
          disabled={!inStock}
          className="btn-lime rounded-full px-6 py-2.5 text-sm font-semibold disabled:opacity-40"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
