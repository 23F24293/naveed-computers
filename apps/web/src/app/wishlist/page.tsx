"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import PageShell from "@/components/PageShell";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";
import { formatPKR } from "@/lib/format";

export default function WishlistPage() {
  const { wishlist, products, builds, addToCart, toggleWishlist } = useStore();
  const savedProducts = products.filter((p) => wishlist.includes(p.slug));
  const savedBuilds = builds.filter((b) => wishlist.includes(b.slug));

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-5">
        <h1 className="font-display text-4xl font-bold">Saved Wishlist</h1>
        <p className="mt-2 text-muted">Keep track of GPUs, CPUs, and custom rigs you plan to order.</p>

        {savedProducts.length === 0 && savedBuilds.length === 0 ? (
          <div className="glow-card mt-8 p-12 text-center">
            <Heart size={40} className="mx-auto text-lime/40" aria-hidden="true" />
            <p className="mt-4 font-display text-2xl font-bold">Your wishlist is empty</p>
            <Link href="/shop" className="btn-lime mt-6 inline-block rounded-full px-6 py-3 text-sm font-semibold">
              Explore Hardware
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-10">
            {savedBuilds.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {savedBuilds.map((b) => (
                  <div key={b.slug} className="glow-card p-5">
                    <p className="font-mono text-xs text-lime">{b.tier}</p>
                    <p className="font-display text-2xl font-bold italic">{b.name}</p>
                    <p className="mt-1 font-mono text-xs text-muted">{b.cpu} · {b.gpu}</p>
                    <p className="mt-3 font-mono text-lg font-bold">{formatPKR(b.price)}</p>
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => addToCart({ itemType: "build", slug: b.slug, title: `${b.name} Gaming PC`, price: b.price })}
                        className="btn-lime flex-1 rounded-full py-2.5 text-xs font-semibold"
                      >
                        Add to Cart
                      </button>
                      <button onClick={() => toggleWishlist(b.slug)} className="rounded-full border border-line px-4 text-xs text-muted hover:text-red-400">
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {savedProducts.length > 0 && (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {savedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </PageShell>
  );
}
