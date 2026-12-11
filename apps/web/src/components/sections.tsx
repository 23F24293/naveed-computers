"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ShoppingCart,
  Heart,
  MessageCircle,
  MapPin,
  Phone,
  Plus,
  Flame,
  Play,
  ExternalLink,
} from "lucide-react";
import { initialSeed } from "@naveed/shared";
import { brands, faqs } from "@/data/mock";
import { discountPercent, formatPKR, whatsappLink } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import { CountUp, GlowCard, Reveal, SectionHeading } from "./ui";
import { HardwareArt } from "./HardwareArt";
import { Logo } from "./Navbar";
import { ProductImage } from "./ProductImage";

/* ---------------- Brand marquee ---------------- */
export function BrandMarquee() {
  const row = [...brands, ...brands];
  return (
    <section className="border-y border-line bg-surface/50 py-6" aria-label="Brands we sell">
      <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <ul className="flex w-max animate-marquee gap-14">
          {row.map((b, i) => (
            <li key={i} aria-hidden={i >= brands.length} className="font-display text-xl font-bold tracking-widest text-fg/40 transition hover:text-lime">
              <Link href={`/shop?brand=${encodeURIComponent(b)}`}>{b}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Prebuilt builds ---------------- */
export function BuildsGrid() {
  const { builds, addToCart, toggleWishlist, wishlist } = useStore();
  return (
    <section className="py-24" aria-labelledby="builds-heading">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHeading
          kicker="Ready to play"
          title={<span id="builds-heading">Prebuilt gaming PCs</span>}
          action={
            <Link href="/builds" className="band-link inline-flex items-center gap-2 text-sm font-semibold">
              View all builds <ArrowRight size={16} aria-hidden="true" />
            </Link>
          }
        >
          Assembled, cable-managed and tested. Plug in and play.
        </SectionHeading>

        <div className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {builds.slice(0, 4).map((b, i) => {
            const off = discountPercent(b.price, b.compareAt);
            const wishlisted = wishlist.includes(b.slug);
            return (
              <Reveal key={b.slug} delay={i * 0.08} className="w-[78%] shrink-0 snap-start sm:w-auto">
                <GlowCard className="group flex h-full flex-col p-4">
                  <Link href={`/builds/${b.slug}`} className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-2xl bg-gradient-to-b from-raised to-bg p-4">
                    <div className="absolute h-24 w-24 rounded-full bg-lime/25 blur-2xl animate-breathe" aria-hidden="true" />
                    <HardwareArt kind="build" className="relative h-28 w-40 transition-transform duration-500 group-hover:scale-110" />
                    <span className="absolute left-3 top-3 rounded-full bg-bg/80 px-3 py-1 font-mono text-[11px] text-muted backdrop-blur">{b.tier}</span>
                    {off && <span className="absolute right-3 top-3 rounded-full bg-lime px-2.5 py-1 font-mono text-[11px] font-bold text-white shadow-[0_0_16px_#7c5cff]">−{off}%</span>}
                  </Link>
                  <Link href={`/builds/${b.slug}`} className="mt-4 font-display text-2xl font-bold italic hover:text-lime">
                    {b.name}
                  </Link>
                  <ul className="mt-2 space-y-0.5 font-mono text-xs text-muted">
                    <li>{b.cpu}</li>
                    <li>{b.gpu}</li>
                    <li>{b.ram} · {b.storage}</li>
                  </ul>
                  <div className="mt-auto pt-5">
                    <p className="font-mono text-lg font-bold">
                      {formatPKR(b.price)}
                      {b.compareAt && <span className="ml-2 text-xs font-normal text-muted line-through">{formatPKR(b.compareAt)}</span>}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() =>
                          addToCart({
                            itemType: "build",
                            slug: b.slug,
                            title: `${b.name} Gaming PC`,
                            subtitle: `${b.cpu} · ${b.gpu}`,
                            price: b.price,
                          })
                        }
                        className="btn-lime flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full text-sm font-semibold"
                      >
                        <ShoppingCart size={16} aria-hidden="true" /> Add to Cart
                      </button>
                      <button
                        onClick={() => toggleWishlist(b.slug)}
                        aria-label={`Add ${b.name} to wishlist`}
                        className={`grid h-11 w-11 place-items-center rounded-full border transition ${
                          wishlisted ? "border-lime bg-lime/15 text-lime" : "border-line hover:border-lime hover:text-lime"
                        }`}
                      >
                        <Heart size={16} fill={wishlisted ? "currentColor" : "none"} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </GlowCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Deals with countdown ---------------- */
function useCountdown(target: number) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, target - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  return left;
}

export function Deals() {
  const { products, addToCart } = useStore();
  const saleProducts = products.filter((p) => (p.compareAt && p.compareAt > p.price) || p.onSale).slice(0, 4);
  const [end] = useState(() => Date.now() + 3 * 86_400_000 - 1234_000);
  const left = useCountdown(end);
  const parts = left === null ? null : [
    { v: Math.floor(left / 86_400_000), l: "Days" },
    { v: Math.floor((left / 3_600_000) % 24), l: "Hrs" },
    { v: Math.floor((left / 60_000) % 60), l: "Min" },
    { v: Math.floor((left / 1000) % 60), l: "Sec" },
  ];

  return (
    <section className="py-24" aria-labelledby="deals-heading">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHeading
          kicker={<><Flame size={14} aria-hidden="true" /> Limited time</>}
          title={<span id="deals-heading">Hot deals</span>}
          action={
            <>
              <div className="flex gap-2" aria-label="Sale ends in" role="timer">
                {(parts ?? [{ v: 0, l: "Days" }, { v: 0, l: "Hrs" }, { v: 0, l: "Min" }, { v: 0, l: "Sec" }]).map((p) => (
                  <div key={p.l} className="band-timer grid w-16 place-items-center py-2">
                    <span className="font-mono text-2xl font-bold tabular-nums">{String(p.v).padStart(2, "0")}</span>
                    <span className="band-sub text-[10px] uppercase tracking-wider">{p.l}</span>
                  </div>
                ))}
              </div>
              <Link href="/deals" className="band-link text-sm font-semibold">
                All deals →
              </Link>
            </>
          }
        />

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {saleProducts.map((d, i) => {
            const off = discountPercent(d.price, d.compareAt);
            const inStock = d.stock > 0 && d.status !== "OUT_OF_STOCK";
            return (
              <Reveal key={d.slug} delay={i * 0.06}>
                <GlowCard className="group flex h-full flex-col p-4">
                  <Link href={`/product/${d.slug}`} className="relative grid aspect-square place-items-center rounded-2xl bg-gradient-to-b from-raised to-bg p-4">
                    <ProductImage
                      product={d}
                      className="transition-transform duration-300 group-hover:scale-105"
                      artClassName="h-24 w-32 transition-transform duration-300 group-hover:scale-105"
                    />
                    {off && <span className="absolute left-3 top-3 rounded-full bg-lime px-2.5 py-1 font-mono text-[11px] font-bold text-white shadow-[0_0_16px_#7c5cff]">−{off}%</span>}
                  </Link>
                  <p className="mt-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-lime">{d.brand}</p>
                  <Link href={`/product/${d.slug}`} className="font-medium leading-snug hover:text-lime">{d.name}</Link>
                  <p className="mt-1 font-mono text-xs text-muted">{d.highlights.slice(0, 2).join(" · ")}</p>
                  <p className={`mt-2 flex items-center gap-1.5 text-xs ${inStock ? "text-lime" : "text-muted"}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${inStock ? "bg-lime" : "bg-muted"}`} />
                    {inStock ? "In stock" : "Out of stock"}
                  </p>
                  <div className="mt-auto pt-4">
                    <p className="font-mono font-bold">
                      {formatPKR(d.price)}
                      {d.compareAt && <span className="ml-2 block text-xs font-normal text-muted line-through sm:inline">{formatPKR(d.compareAt)}</span>}
                    </p>
                    <button
                      disabled={!inStock}
                      onClick={() =>
                        addToCart({
                          itemType: "product",
                          slug: d.slug,
                          title: d.name,
                          subtitle: d.brand,
                          category: d.category,
                          price: d.price,
                        })
                      }
                      className="btn-lime mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ShoppingCart size={16} aria-hidden="true" /> {inStock ? "Add to Cart" : "Out of Stock"}
                    </button>
                  </div>
                </GlowCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Build Reels & Customer Handovers ---------------- */
export function ReelsStrip() {
  return (
    <section className="py-20" aria-labelledby="reels-heading">
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading kicker="Real builds · Real proof" title={<span id="reels-heading">Watch before you order.</span>}>
            Every custom rig gets stress-tested and filmed on our bench before dispatch.
          </SectionHeading>
          <a
            href="https://www.instagram.com/naveedcomputers.store/"
            target="_blank"
            rel="noopener noreferrer"
            className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-lime hover:underline"
          >
            @naveedcomputers.store <ExternalLink size={15} aria-hidden="true" />
          </a>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {initialSeed.homepage.reels.map((r, i) => (
            <Reveal key={r.id} delay={i * 0.08}>
              <GlowCard className="group flex flex-col justify-between p-5">
                <div className="relative flex aspect-[16/10] flex-col justify-between overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-raised via-bg to-surface p-4">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full border border-lime/40 bg-surface/90 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-lime">
                      {r.platform}
                    </span>
                    <span className="font-mono text-xs text-muted">{r.priceLabel}</span>
                  </div>
                  <div className="grid place-items-center py-3">
                    <span className="grid h-14 w-14 place-items-center rounded-full border border-lime/60 bg-lime/20 text-lime shadow-[0_0_24px_rgb(124_92_255/0.3)] transition group-hover:scale-110 group-hover:bg-lime group-hover:text-white">
                      <Play size={22} fill="currentColor" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-muted">24h FurMark + Game FPS Verified</p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <p className="font-display text-lg font-bold">{r.title}</p>
                  <Link href={`/builds/${r.buildSlug}`} className="shrink-0 rounded-full border border-line px-4 py-2 font-mono text-xs font-semibold text-lime transition hover:border-lime hover:bg-lime hover:text-black">
                    Shop build →
                  </Link>
                </div>
              </GlowCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Stats ---------------- */
const stats = [
  { to: 5000, suffix: "+", label: "PCs built" },
  { to: new Date().getFullYear() - 2007, suffix: " yrs", label: "In business" },
  { to: 50, suffix: "+", label: "Cities delivered" },
  { to: 24, suffix: "h", label: "Stress test per build" },
];

export function Stats() {
  return (
    <section className="py-16" aria-label="Naveed Computers in numbers">
      <div className="mx-auto max-w-7xl px-5">
        <div className="glow-card grid grid-cols-2 gap-y-10 p-8 sm:p-12 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div key={s.label} className={`px-4 ${i > 0 ? "lg:border-l lg:border-line" : ""}`}>
              <CountUp to={s.to} suffix={s.suffix} className="font-mono text-4xl font-bold text-lime [text-shadow:0_0_24px_rgb(124_92_255/0.4)] sm:text-5xl" />
              <p className="mt-2 text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- FAQ ---------------- */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="py-24" aria-labelledby="faq-heading">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[1fr_1.4fr]">
        <SectionHeading kicker="Questions" title={<span id="faq-heading">Buying from us, explained.</span>}>
          Still unsure? Message us on WhatsApp — a real person replies.
        </SectionHeading>
        <ul className="divide-y divide-line rounded-3xl border border-line bg-surface">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <li key={f.q}>
                <button
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex min-h-16 w-full items-center justify-between gap-4 px-6 py-4 text-left font-medium transition hover:text-lime"
                >
                  {f.q}
                  <Plus size={18} className={`shrink-0 text-lime transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`} aria-hidden="true" />
                </button>
                <div className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <p className="overflow-hidden px-6 text-muted">
                    <span className="block pb-5">{f.a}</span>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- CTA + Footer ---------------- */
export function Footer() {
  return (
    <footer className="mt-12 border-t border-line pb-20 lg:pb-0">
      <div className="circuit-line" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-5 py-16">
        <div className="glow-card mb-16 flex flex-col items-start justify-between gap-6 p-8 sm:p-12 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-3xl font-bold italic sm:text-4xl">Ready to power up?</h2>
            <p className="mt-2 text-muted">Build it yourself or let our team spec it for your budget.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/builder" className="btn-lime inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-semibold">
              Configure PC <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/builds" className="inline-flex items-center rounded-full border border-line px-7 py-3.5 font-semibold transition hover:border-lime hover:text-lime">
              Shop builds
            </Link>
          </div>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-muted">Custom gaming PCs and original components. Serving gamers across Pakistan since 2007.</p>
          </div>
          <div>
            <p className="font-display font-semibold">Shop</p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li><Link href="/shop" className="transition hover:text-lime">All Hardware</Link></li>
              <li><Link href="/builds" className="transition hover:text-lime">Prebuilt PCs</Link></li>
              <li><Link href="/builder" className="transition hover:text-lime">PC Builder</Link></li>
              <li><Link href="/shop/graphics-cards" className="transition hover:text-lime">Graphics Cards</Link></li>
              <li><Link href="/deals" className="transition hover:text-lime">Hot Deals & Bundles</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-display font-semibold">Support</p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li><Link href="/track-order" className="transition hover:text-lime">Track order</Link></li>
              <li><Link href="/shipping" className="transition hover:text-lime">Shipping & Delivery</Link></li>
              <li><Link href="/warranty" className="transition hover:text-lime">Warranty & Returns</Link></li>
              <li><Link href="/faq" className="transition hover:text-lime">FAQ</Link></li>
              <li><Link href="/about" className="transition hover:text-lime">About Us</Link></li>
              <li><Link href="/contact" className="transition hover:text-lime">Contact</Link></li>
              <li><Link href="/policies" className="transition hover:text-lime">Privacy & Terms</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-display font-semibold">Visit the shop</p>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              <li className="flex gap-2">
                <MapPin size={16} className="mt-0.5 shrink-0 text-lime" aria-hidden="true" />
                <span>Peshawar: Shop 5, Inside Ganj Gate · Nowshera: Firdos Plaza</span>
              </li>
              <li className="flex gap-2">
                <Phone size={16} className="mt-0.5 shrink-0 text-lime" aria-hidden="true" />
                <span>+92 321 9091399</span>
              </li>
            </ul>
          </div>
        </div>
        <p className="mt-14 border-t border-line pt-6 text-xs text-muted">© {new Date().getFullYear()} Naveed Computers. All rights reserved.</p>
      </div>
    </footer>
  );
}

/* ---------------- Floating WhatsApp ---------------- */
export function WhatsAppFloat() {
  return (
    <a
      href={whatsappLink("Hi Naveed Computers, I'd like help choosing a PC build.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-20 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-lime text-white shadow-[0_0_30px_rgb(124_92_255/0.5)] transition hover:scale-105 lg:bottom-5"
    >
      <span className="absolute inset-0 rounded-full bg-lime animate-ping-slow" aria-hidden="true" />
      <MessageCircle size={26} className="relative" aria-hidden="true" />
    </a>
  );
}
