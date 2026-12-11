"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Cpu,
  GitCompareArrows,
  Home,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatLac, formatPKR } from "@/lib/format";
import { HardwareArt } from "./HardwareArt";

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateQty, removeFromCart, subtotal, cartCount } = useStore();
  if (!cartOpen) return null;

  const freeProgress = Math.min(100, Math.round((subtotal / 250_000) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-line bg-bg shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingCart size={18} className="text-lime" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold">Your Cart ({cartCount})</h2>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="grid h-9 w-9 place-items-center rounded-full border border-line hover:border-lime hover:text-lime"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-line bg-surface/60 px-5 py-3">
          <p className="text-xs text-muted">
            {subtotal >= 250_000
              ? "Free insured nationwide delivery unlocked!"
              : `Add ${formatPKR(250_000 - subtotal)} more for free nationwide delivery`}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-lime shadow-[0_0_10px_#7c5cff] transition-all duration-300" style={{ width: `${freeProgress}%` }} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="grid h-full place-items-center text-center">
              <div>
                <Cpu size={44} className="mx-auto text-lime/40" aria-hidden="true" />
                <p className="mt-4 font-display text-lg font-semibold">Your cart is empty</p>
                <p className="mt-1 text-sm text-muted">Browse parts or configure a custom gaming rig.</p>
                <div className="mt-6 flex justify-center gap-3">
                  <Link href="/shop" onClick={() => setCartOpen(false)} className="btn-lime rounded-full px-5 py-2.5 text-sm font-semibold">
                    Browse Shop
                  </Link>
                  <Link
                    href="/builder"
                    onClick={() => setCartOpen(false)}
                    className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold hover:border-lime hover:text-lime"
                  >
                    PC Builder
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <ul className="space-y-3">
              {cart.map((item) => (
                <li key={item.slug} className="flex gap-3 rounded-2xl border border-line bg-surface p-3">
                  <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-raised p-2">
                    <HardwareArt kind={(item.category as never) || "build"} className="h-12 w-12" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-sm">{item.title}</p>
                    {item.subtitle && <p className="font-mono text-[11px] text-muted">{item.subtitle}</p>}
                    <p className="mt-1 font-mono text-sm font-bold text-lime">{formatPKR(item.price * item.qty)}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-line bg-bg">
                        <button
                          onClick={() => updateQty(item.slug, item.qty - 1)}
                          aria-label="Decrease quantity"
                          className="grid h-7 w-7 place-items-center text-muted hover:text-lime"
                        >
                          <Minus size={12} aria-hidden="true" />
                        </button>
                        <span className="px-2 font-mono text-xs">{item.qty}</span>
                        <button
                          onClick={() => updateQty(item.slug, item.qty + 1)}
                          aria-label="Increase quantity"
                          className="grid h-7 w-7 place-items-center text-muted hover:text-lime"
                        >
                          <Plus size={12} aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.slug)}
                        aria-label={`Remove ${item.title}`}
                        className="text-muted hover:text-red-400"
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-line bg-surface p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted">Subtotal</span>
              <div className="text-right">
                <span className="font-mono text-xl font-bold text-lime">{formatPKR(subtotal)}</span>
                <span className="ml-2 font-mono text-xs text-muted">({formatLac(subtotal)})</span>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className="flex min-h-11 items-center justify-center rounded-full border border-line text-sm font-semibold hover:border-lime hover:text-lime"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="btn-lime flex min-h-11 items-center justify-center gap-1.5 rounded-full text-sm font-semibold"
              >
                Checkout <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

export { SearchModal } from "./SearchModal";

export function ToastBanner() {
  const { toast, compare } = useStore();
  return (
    <>
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full border border-lime/60 bg-bg/95 px-5 py-2.5 font-mono text-xs text-lime shadow-[0_0_24px_rgb(124_92_255/0.35)] backdrop-blur lg:bottom-6"
        >
          {toast}
        </div>
      )}
      {compare.length > 0 && (
        <Link
          href="/compare"
          className="fixed bottom-20 left-5 z-40 hidden items-center gap-2 rounded-full border border-lime bg-surface/95 px-4 py-2.5 font-mono text-xs font-semibold text-lime shadow-[0_0_20px_rgb(124_92_255/0.3)] backdrop-blur sm:inline-flex lg:bottom-6"
        >
          <GitCompareArrows size={15} aria-hidden="true" /> Compare ({compare.length})
        </Link>
      )}
    </>
  );
}

export function MobileDock() {
  const pathname = usePathname();
  const { cartCount, setCartOpen } = useStore();
  const nav = [
    { href: "/", label: "Home", icon: Home },
    { href: "/shop", label: "Shop", icon: ShoppingBag },
    { href: "/builder", label: "Builder", icon: Cpu },
    { href: "/account", label: "Account", icon: User },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-bg/95 px-2 py-1.5 backdrop-blur-xl lg:hidden"
    >
      {nav.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium ${
              active ? "text-lime" : "text-muted"
            }`}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
      <button
        onClick={() => setCartOpen(true)}
        className="relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium text-muted hover:text-lime"
      >
        <ShoppingCart size={18} aria-hidden="true" />
        <span>Cart ({cartCount})</span>
      </button>
    </nav>
  );
}
