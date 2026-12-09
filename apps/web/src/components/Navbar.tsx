"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Heart, ShoppingCart, Menu, X, User, Sun, Moon, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/builds", label: "Prebuilt PCs" },
  { href: "/builder", label: "PC Builder" },
  { href: "/deals", label: "Deals", hot: true },
];

export function Logo() {
  return (
    <Link href="/" className="group flex items-center" aria-label="Naveed Computers home">
      <span className="flex flex-col leading-none">
        <span className="font-display text-xl font-extrabold tracking-tight transition-colors duration-300 group-hover:text-lime">
          NAVEED<span className="text-gradient">.</span>
        </span>
        <span className="mt-1 font-mono text-[9px] font-medium uppercase tracking-[0.38em] text-muted">Computers</span>
      </span>
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const { cartCount, wishlist, customer, setCartOpen, setSearchOpen, theme, toggleTheme } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [hovered, setHovered] = useState<number | null>(null);
  const [pill, setPill] = useState({ left: 0, width: 0, visible: false });

  const activeIndex = links.findIndex((l) => (l.href === "/" ? pathname === "/" : pathname.startsWith(l.href)));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const placePill = useCallback(() => {
    const idx = hovered ?? activeIndex;
    const el = idx >= 0 ? itemRefs.current[idx] : null;
    if (!el) return setPill((p) => ({ ...p, visible: false }));
    setPill({ left: el.offsetLeft, width: el.offsetWidth, visible: true });
  }, [hovered, activeIndex]);

  useLayoutEffect(() => {
    placePill();
  }, [placePill]);

  useEffect(() => {
    window.addEventListener("resize", placePill);
    document.fonts?.ready.then(placePill);
    return () => window.removeEventListener("resize", placePill);
  }, [placePill]);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 overflow-x-clip transition-all duration-500 ${scrolled ? "pt-2" : "pt-4"}`}>
      <div className={`relative mx-auto px-3 transition-[max-width] duration-500 ease-out sm:px-5 ${scrolled ? "max-w-6xl" : "max-w-7xl"}`}>
        <div className="nav-shell relative rounded-[22px] backdrop-blur-2xl">
          <span className="nav-trace l hidden md:block" aria-hidden="true" />
          <span className="nav-trace r hidden md:block" aria-hidden="true" />
          <span className="nav-node -left-1 hidden md:block" aria-hidden="true" />
          <span className="nav-node -right-1 hidden md:block" aria-hidden="true" />
          <span className="nav-edge" aria-hidden="true" />

          <nav className={`flex items-center justify-between gap-4 px-3 transition-[height] duration-500 sm:px-4 ${scrolled ? "h-16" : "h-[72px]"}`} aria-label="Main">
            <Logo />

            <ul onMouseLeave={() => setHovered(null)} className="nav-links relative hidden items-center border border-line/70 bg-raised/40 p-1 lg:flex">
              <span
                className="nav-pill"
                aria-hidden="true"
                style={{ left: pill.left, width: pill.width, opacity: pill.visible ? 1 : 0, top: 4, bottom: 4 }}
              />
              {links.map((l, i) => {
                const active = i === activeIndex;
                const lit = hovered === null ? active : hovered === i;
                return (
                  <li key={l.href} ref={(el) => { itemRefs.current[i] = el; }} onMouseEnter={() => setHovered(i)} className="relative">
                    <Link
                      href={l.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative z-10 flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold tracking-wide transition-colors duration-200 xl:px-5 ${
                        lit ? "text-fg" : "text-muted hover:text-fg"
                      }`}
                    >
                      {l.label}
                      {l.hot && (
                        <span className="rounded-full bg-gradient-to-r from-lime to-cyan px-1.5 py-px font-mono text-[9px] font-bold uppercase text-white">
                          Hot
                        </span>
                      )}
                    </Link>
                    {active && <span className="nav-link-dot" aria-hidden="true" />}
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setSearchOpen(true)}
                aria-label="Search store (Ctrl+K)"
                className="icon-btn !hidden !w-auto gap-2 px-3 md:!flex md:items-center"
              >
                <Search size={17} aria-hidden="true" />
                <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted xl:inline">Ctrl K</kbd>
              </button>
              <button onClick={() => setSearchOpen(true)} aria-label="Search store" className="icon-btn md:!hidden">
                <Search size={17} aria-hidden="true" />
              </button>
              <button
                onClick={toggleTheme}
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                title={theme === "dark" ? "Light mode" : "Dark mode"}
                className="icon-btn"
              >
                <span key={theme} className="chip-enter grid place-items-center">
                  {theme === "dark" ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
                </span>
              </button>
              <Link href="/wishlist" aria-label={`Wishlist, ${wishlist.length} items`} className="icon-btn !hidden sm:!grid">
                <Heart size={17} aria-hidden="true" />
                {wishlist.length > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full border border-lime bg-surface px-1 font-mono text-[10px] font-bold text-lime">
                    {wishlist.length}
                  </span>
                )}
              </Link>
              <button onClick={() => setCartOpen(true)} aria-label={`Cart, ${cartCount} items`} className="icon-btn">
                <ShoppingCart size={17} aria-hidden="true" />
                <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-gradient-to-br from-lime to-cyan px-1 font-mono text-[10px] font-bold text-white shadow-[0_0_12px_rgb(124_92_255/0.7)]">
                  {cartCount}
                </span>
              </button>
              {customer ? (
                <Link href="/account" className="btn-ghost hidden items-center gap-2 rounded-full px-4 py-2.5 text-sm sm:inline-flex">
                  <User size={15} aria-hidden="true" /> {customer.name.split(" ")[0]}
                </Link>
              ) : (
                <Link href="/login" className="btn-lime group hidden items-center gap-1.5 rounded-full px-5 py-2.5 text-sm sm:inline-flex">
                  Login
                  <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              )}
              <button
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                className="icon-btn lg:!hidden"
              >
                {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
              </button>
            </div>
          </nav>
        </div>
      </div>

      {open && (
        <div className="nav-mobile-panel nav-shell relative mx-3 mt-2 rounded-[22px] px-4 pb-5 pt-3 backdrop-blur-2xl sm:mx-5 lg:hidden">
          <ul className="flex flex-col gap-1">
            {[...links, { href: "/track-order", label: "Track Order" }, { href: "/about", label: "About Us" }, { href: "/contact", label: "Contact" }].map((l, i) => {
              const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
              return (
                <li key={l.href} className="chip-enter" style={{ animationDelay: `${i * 35}ms`, animationFillMode: "backwards" }}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className={`group flex items-center justify-between px-4 py-3 text-base font-semibold transition ${
                      active ? "bg-lime/15 text-fg" : "hover:bg-raised"
                    }`}
                  >
                    {l.label}
                    <ArrowRight size={16} className={`transition ${active ? "text-cyan" : "text-muted group-hover:translate-x-1 group-hover:text-cyan"}`} aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
          {!customer && (
            <Link href="/login" onClick={() => setOpen(false)} className="btn-lime mt-3 flex items-center justify-center gap-2 rounded-2xl py-3 text-sm sm:hidden">
              Login <ArrowRight size={15} aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
