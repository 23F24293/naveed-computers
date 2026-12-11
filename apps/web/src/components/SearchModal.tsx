"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CornerDownLeft, Search, SearchX, TrendingUp, X } from "lucide-react";
import { initialSeed, type PrebuiltBuild, type Product } from "@naveed/shared";
import { useStore } from "@/context/StoreContext";
import { formatLac, formatPKR } from "@/lib/format";
import { ProductImage } from "./ProductImage";

const MAX_PRODUCTS = 6;
const categoryName = new Map(initialSeed.categories.map((c) => [c.slug, c.name]));

type Result =
  | { kind: "product"; href: string; item: Product }
  | { kind: "build"; href: string; item: PrebuiltBuild }
  | { kind: "all"; href: string };

function tokens(q: string) {
  return q.toLowerCase().split(/\s+/).filter(Boolean);
}

/** Score a product against the query words: 0 = no match. Every word must match somewhere. */
function scoreProduct(p: Product, words: string[], phrase: string): number {
  const name = p.name.toLowerCase();
  const brand = p.brand.toLowerCase();
  const cat = (categoryName.get(p.category) ?? p.category).toLowerCase();
  const extra = `${p.highlights.join(" ")} ${Object.values(p.specs).join(" ")}`.toLowerCase();
  let score = 0;
  for (const w of words) {
    if (name.includes(w)) score += 10;
    else if (brand.includes(w)) score += 6;
    else if (cat.includes(w)) score += 4;
    else if (extra.includes(w)) score += 1;
    else return 0;
  }
  if (name.startsWith(phrase)) score += 15;
  else if (name.includes(phrase)) score += 8;
  if (p.stock > 0) score += 2;
  return score;
}

/** Wrap the parts of `text` that match any query word in a highlight. */
function Highlight({ text, words }: { text: string; words: string[] }): ReactNode {
  if (words.length === 0) return text;
  const escaped = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${escaped.join("|")})`, "gi"));
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="rounded-sm bg-lime/20 px-0.5 text-lime">
        {part}
      </mark>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    )
  );
}

export function SearchModal() {
  const { searchOpen, setSearchOpen, products, builds } = useStore();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const listRef = useRef<HTMLDivElement>(null);

  const close = () => {
    setSearchOpen(false);
    setQuery("");
    setActive(0);
  };

  // Escape closes; lock page scroll while open.
  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchOpen]);

  const q = query.trim();
  const words = useMemo(() => tokens(q), [q]);

  const { productHits, totalHits, buildHits, categoryHits } = useMemo(() => {
    if (!q) return { productHits: [] as Product[], totalHits: 0, buildHits: [] as PrebuiltBuild[], categoryHits: [] as typeof initialSeed.categories };
    const phrase = q.toLowerCase();
    const scored = products
      .map((p) => ({ p, s: scoreProduct(p, words, phrase) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s);
    const buildMatches = builds.filter((b) => {
      const hay = `${b.name} ${b.tier} ${b.cpu} ${b.gpu} ${b.ram}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
    const cats = initialSeed.categories.filter((c) => words.some((w) => c.name.toLowerCase().includes(w) || c.slug.includes(w)));
    return {
      productHits: scored.slice(0, MAX_PRODUCTS).map((x) => x.p),
      totalHits: scored.length,
      buildHits: buildMatches.slice(0, 2),
      categoryHits: cats.slice(0, 4),
    };
  }, [q, words, products, builds]);

  // Empty-state data: busiest categories and most-stocked brands.
  const { topCategories, topBrands } = useMemo(() => {
    const catCount = new Map<string, number>();
    const brandCount = new Map<string, number>();
    for (const p of products) {
      catCount.set(p.category, (catCount.get(p.category) ?? 0) + 1);
      brandCount.set(p.brand, (brandCount.get(p.brand) ?? 0) + 1);
    }
    return {
      topCategories: initialSeed.categories
        .filter((c) => catCount.has(c.slug))
        .map((c) => ({ ...c, count: catCount.get(c.slug)! }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8),
      topBrands: [...brandCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name]) => name),
    };
  }, [products]);

  // Flat list of keyboard-selectable results, in display order.
  const results: Result[] = useMemo(() => {
    if (!q) return [];
    const list: Result[] = [
      ...buildHits.map((b) => ({ kind: "build" as const, href: `/builds/${b.slug}`, item: b })),
      ...productHits.map((p) => ({ kind: "product" as const, href: `/product/${p.slug}`, item: p })),
    ];
    if (totalHits > 0) list.push({ kind: "all", href: `/search?q=${encodeURIComponent(q)}` });
    return list;
  }, [q, buildHits, productHits, totalHits]);

  useEffect(() => setActive(0), [q]);

  // Keep the highlighted row in view while using the arrow keys.
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!searchOpen) return null;

  const go = (href: string) => {
    close();
    router.push(href);
  };

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    }
  };

  const rowClass = (i: number) =>
    `group flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition ${
      active === i ? "border-lime/70 bg-lime/10" : "border-transparent hover:border-line hover:bg-bg/60"
    }`;

  let index = -1;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-[8vh] sm:px-4" role="dialog" aria-modal="true" aria-label="Search store">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={close} />
      <div className="relative z-10 flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-[0_24px_80px_rgb(0_0_0/0.6),0_0_0_1px_rgb(124_92_255/0.15)]">
        {/* Search field */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const target = results[active];
            if (target) go(target.href);
            else if (q) go(`/search?q=${encodeURIComponent(q)}`);
          }}
          className="flex items-center gap-3 border-b border-line px-5 py-3.5 transition-colors focus-within:border-lime/60"
        >
          <Search size={20} className="shrink-0 text-lime" aria-hidden="true" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKey}
            placeholder="Search products, brands or categories…"
            aria-label="Search products"
            aria-controls="search-results"
            aria-activedescendant={results.length ? `search-opt-${active}` : undefined}
            role="combobox"
            aria-expanded={results.length > 0}
            className="search-field min-w-0 flex-1 bg-transparent py-1.5 text-base text-fg outline-none placeholder:text-muted"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted hover:bg-raised hover:text-fg"
            >
              <X size={15} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={close}
            className="shrink-0 rounded-lg border border-line px-2 py-1 font-mono text-[10px] text-muted hover:border-lime hover:text-fg"
          >
            ESC
          </button>
        </form>

        {/* Body */}
        <div
          ref={listRef}
          id="search-results"
          role="listbox"
          className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4"
          style={{ scrollbarWidth: "thin", scrollbarColor: "rgb(124 92 255 / 0.35) transparent" }}
        >
          {!q && (
            <div className="space-y-6 p-1">
              <div>
                <p className="mb-3 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-muted">
                  <TrendingUp size={13} className="text-lime" aria-hidden="true" /> Popular brands
                </p>
                <div className="flex flex-wrap gap-2">
                  {topBrands.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setQuery(b)}
                      className="rounded-full border border-line bg-bg/60 px-3.5 py-1.5 text-xs font-medium text-fg/90 transition hover:border-lime hover:text-lime"
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-muted">Browse categories</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {topCategories.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/shop/${c.slug}`}
                      onClick={close}
                      className="rounded-2xl border border-line bg-bg/50 px-3.5 py-3 transition hover:border-lime"
                    >
                      <p className="truncate text-sm font-semibold">{c.name}</p>
                      <p className="font-mono text-[11px] text-muted">{c.count} items</p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}

          {q && categoryHits.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2 px-1">
              {categoryHits.map((c) => (
                <Link
                  key={c.slug}
                  href={`/shop/${c.slug}`}
                  onClick={close}
                  className="inline-flex items-center gap-1.5 rounded-full border border-lime/40 bg-lime/10 px-3 py-1 text-xs font-semibold text-lime hover:bg-lime/20"
                >
                  {c.name} <ArrowRight size={12} aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}

          {q && buildHits.length > 0 && (
            <section className="mb-3">
              <p className="mb-1.5 px-2 font-mono text-[11px] uppercase tracking-widest text-lime">Prebuilt PCs</p>
              {buildHits.map((b) => {
                index++;
                const i = index;
                return (
                  <button
                    key={b.slug}
                    id={`search-opt-${i}`}
                    data-index={i}
                    role="option"
                    aria-selected={active === i}
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(`/builds/${b.slug}`)}
                    className={rowClass(i)}
                  >
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-b from-raised to-bg font-display text-xs font-bold italic text-lime">
                      PC
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display font-bold italic">
                        <Highlight text={b.name} words={words} />
                      </span>
                      <span className="block truncate font-mono text-[11px] text-muted">
                        {b.cpu} · {b.gpu}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-sm font-bold text-lime">{formatLac(b.price)}</span>
                  </button>
                );
              })}
            </section>
          )}

          {q && productHits.length > 0 && (
            <section>
              <p className="mb-1.5 flex items-baseline justify-between px-2 font-mono text-[11px] uppercase tracking-widest text-muted">
                <span>Products</span>
                <span className="normal-case tracking-normal">{totalHits} found</span>
              </p>
              {productHits.map((p) => {
                index++;
                const i = index;
                const inStock = p.stock > 0 && p.status !== "OUT_OF_STOCK";
                return (
                  <button
                    key={p.slug}
                    id={`search-opt-${i}`}
                    data-index={i}
                    role="option"
                    aria-selected={active === i}
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(`/product/${p.slug}`)}
                    className={rowClass(i)}
                  >
                    <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-white/95 p-1">
                      <ProductImage product={p} artClassName="h-9 w-12" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-sm font-medium leading-snug">
                        <Highlight text={p.name} words={words} />
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-muted">
                        <span className="truncate">{p.brand}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{categoryName.get(p.category) ?? p.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className={`inline-flex shrink-0 items-center gap-1 ${inStock ? "text-lime" : ""}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${inStock ? "bg-lime" : "bg-muted"}`} />
                          {inStock ? "In stock" : "Out of stock"}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block font-mono text-sm font-bold text-lime">{formatPKR(p.price)}</span>
                      {p.compareAt && <span className="block font-mono text-[11px] text-muted line-through">{formatPKR(p.compareAt)}</span>}
                    </span>
                  </button>
                );
              })}
            </section>
          )}

          {q && totalHits > 0 && (() => {
            index++;
            const i = index;
            return (
              <button
                id={`search-opt-${i}`}
                data-index={i}
                role="option"
                aria-selected={active === i}
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(`/search?q=${encodeURIComponent(q)}`)}
                className={`mt-2 flex w-full items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                  active === i ? "border-lime bg-lime text-black" : "border-line text-fg hover:border-lime"
                }`}
              >
                See all {totalHits} results for “{q}” <ArrowRight size={15} aria-hidden="true" />
              </button>
            );
          })()}

          {q && totalHits === 0 && buildHits.length === 0 && (
            <div className="px-4 py-10 text-center">
              <SearchX size={36} className="mx-auto text-muted" aria-hidden="true" />
              <p className="mt-3 font-semibold">No results for “{q}”</p>
              <p className="mt-1 text-sm text-muted">Check the spelling, try fewer words, or browse a category.</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {topCategories.slice(0, 5).map((c) => (
                  <Link
                    key={c.slug}
                    href={`/shop/${c.slug}`}
                    onClick={close}
                    className="rounded-full border border-line px-3 py-1 text-xs hover:border-lime hover:text-lime"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Keyboard hints */}
        <div className="hidden items-center gap-4 border-t border-line px-5 py-2.5 font-mono text-[10px] text-muted sm:flex">
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-line px-1.5 py-0.5">↑</kbd>
            <kbd className="rounded border border-line px-1.5 py-0.5">↓</kbd> navigate
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="inline-flex items-center rounded border border-line px-1.5 py-0.5">
              <CornerDownLeft size={10} aria-hidden="true" />
            </kbd>{" "}
            open
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-line px-1.5 py-0.5">esc</kbd> close
          </span>
          <span className="ml-auto">{products.length} products</span>
        </div>
      </div>
    </div>
  );
}
