"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { initialSeed, type CategorySlug } from "@naveed/shared";
import { useStore } from "@/context/StoreContext";
import ProductCard from "./ProductCard";
import { Reveal, SectionHeading } from "./ui";

const PAGE_SIZE = 8;

/** Home page product grid: category tabs + Previous / Next paging. */
export default function ProductShowcase() {
  const { products } = useStore();
  const [category, setCategory] = useState<CategorySlug | "all">("all");
  const [page, setPage] = useState(0);

  // Only offer tabs for categories that actually have products to show.
  const tabs = useMemo(
    () => initialSeed.categories.filter((c) => products.some((p) => p.category === c.slug)),
    [products]
  );

  const list = useMemo(() => {
    const inCategory = category === "all" ? products : products.filter((p) => p.category === category);
    // In-stock items first, then the rest, keeping catalog order within each group.
    return [...inCategory].sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0));
  }, [products, category]);

  const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const current = Math.min(page, pageCount - 1);
  const visible = list.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE);

  const chooseCategory = (slug: CategorySlug | "all") => {
    setCategory(slug);
    setPage(0);
  };

  return (
    <section className="py-24" aria-labelledby="showcase-heading">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHeading
          kicker="Fresh in store"
          title={<span id="showcase-heading">Shop our products</span>}
          action={
            <Link href="/shop" className="band-link inline-flex items-center gap-2 text-sm font-semibold">
              View all products <ArrowRight size={16} aria-hidden="true" />
            </Link>
          }
        >
          Components, peripherals and accessories, 100% original with warranty.
        </SectionHeading>

        {products.length === 0 ? (
          <p className="rounded-3xl border border-line bg-surface p-10 text-center text-muted">
            New products are being added. Check back soon or{" "}
            <Link href="/contact" className="text-lime hover:underline">contact us</Link> for availability.
          </p>
        ) : (
          <>
            <div className="-mx-5 mb-8 flex gap-2 overflow-x-auto px-5 pb-1 no-scrollbar" role="tablist" aria-label="Product categories">
              {[{ slug: "all" as const, name: "All" }, ...tabs].map((c) => {
                const active = category === c.slug;
                return (
                  <button
                    key={c.slug}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => chooseCategory(c.slug)}
                    className={`min-h-10 shrink-0 rounded-full border px-4 font-mono text-xs font-semibold transition ${
                      active ? "border-lime bg-lime text-black" : "border-line text-muted hover:border-lime hover:text-fg"
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-live="polite">
              {visible.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.04}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>

            <nav className="mt-10 flex items-center justify-center gap-4" aria-label="Product pages">
              <button
                type="button"
                onClick={() => setPage(current - 1)}
                disabled={current === 0}
                aria-label="Previous products"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line px-5 text-sm font-semibold transition hover:border-lime hover:text-lime disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:text-current"
              >
                <ChevronLeft size={16} aria-hidden="true" /> Previous
              </button>
              <span className="font-mono text-xs text-muted" aria-live="polite">
                Page {current + 1} of {pageCount}
              </span>
              <button
                type="button"
                onClick={() => setPage(current + 1)}
                disabled={current >= pageCount - 1}
                aria-label="Next products"
                className="btn-lime inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next <ChevronRight size={16} aria-hidden="true" />
              </button>
            </nav>
          </>
        )}
      </div>
    </section>
  );
}
