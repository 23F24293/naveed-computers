"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingCart, Tag, Trash2 } from "lucide-react";
import { initialSeed } from "@naveed/shared";
import PageShell from "@/components/PageShell";
import { HardwareArt } from "@/components/HardwareArt";
import { useStore } from "@/context/StoreContext";
import { API_BASE } from "@/lib/api";
import { formatLac, formatPKR } from "@/lib/format";

export default function CartPage() {
  const { cart, updateQty, removeFromCart, subtotal, showToast } = useStore();
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [appliedCode, setAppliedCode] = useState<string | null>(null);

  const applyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    try {
      const res = await fetch(`${API_BASE}/coupons/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      if (res.ok) {
        const data = await res.json();
        setDiscount(data.discount);
        setAppliedCode(code);
        showToast(`Applied ${code} (−${formatPKR(data.discount)})`);
        return;
      }
    } catch {
      // fallback to seed coupons
    }
    const found = initialSeed.coupons.find((c) => c.code === code && c.active);
    if (!found) {
      showToast("Invalid or expired coupon code");
      return;
    }
    if (subtotal < found.minOrder) {
      showToast(`Min order ${formatPKR(found.minOrder)} required`);
      return;
    }
    const val = found.type === "PERCENT" ? Math.round((subtotal * found.value) / 100) : found.value;
    setDiscount(val);
    setAppliedCode(code);
    showToast(`Applied ${code} (−${formatPKR(val)})`);
  };

  const finalTotal = Math.max(0, subtotal - discount);

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-5">
        <h1 className="font-display text-4xl font-bold">Shopping Cart</h1>

        {cart.length === 0 ? (
          <div className="glow-card mt-8 p-12 text-center">
            <ShoppingCart size={44} className="mx-auto text-lime/50" aria-hidden="true" />
            <p className="mt-4 font-display text-2xl font-bold">Your cart is empty</p>
            <p className="mt-2 text-muted">Explore graphics cards, CPUs, or build a custom PC.</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href="/shop" className="btn-lime rounded-full px-6 py-3 text-sm font-semibold">
                Shop Hardware
              </Link>
              <Link href="/builder" className="rounded-full border border-line px-6 py-3 text-sm font-semibold hover:border-lime hover:text-lime">
                PC Builder
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            <ul className="space-y-4">
              {cart.map((item) => (
                <li key={item.slug} className="glow-card flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
                  <div className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-raised p-2">
                    <HardwareArt kind={(item.category as never) || "build"} className="h-14 w-16" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg font-bold">{item.title}</p>
                    {item.subtitle && <p className="font-mono text-xs text-muted">{item.subtitle}</p>}
                    <p className="mt-1 font-mono text-sm font-semibold text-lime">{formatPKR(item.price)} each</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="inline-flex items-center rounded-full border border-line bg-bg px-1.5 py-1">
                      <button
                        onClick={() => updateQty(item.slug, item.qty - 1)}
                        aria-label="Decrease quantity"
                        className="grid h-8 w-8 place-items-center text-muted hover:text-lime"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center font-mono text-sm">{item.qty}</span>
                      <button
                        onClick={() => updateQty(item.slug, item.qty + 1)}
                        aria-label="Increase quantity"
                        className="grid h-8 w-8 place-items-center text-muted hover:text-lime"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <p className="w-28 text-right font-mono text-base font-bold">{formatPKR(item.price * item.qty)}</p>
                    <button
                      onClick={() => removeFromCart(item.slug)}
                      aria-label={`Remove ${item.title}`}
                      className="text-muted hover:text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <aside className="glow-card h-fit p-6">
              <h2 className="font-display text-xl font-bold">Order Summary</h2>

              <form onSubmit={applyCoupon} className="mt-5 flex gap-2">
                <div className="flex flex-1 items-center gap-2 rounded-full border border-line bg-bg px-4">
                  <Tag size={14} className="text-lime" aria-hidden="true" />
                  <input
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Coupon (e.g. NAVEED5K)"
                    className="w-full bg-transparent py-2.5 font-mono text-xs uppercase outline-none"
                  />
                </div>
                <button type="submit" className="rounded-full border border-lime px-4 font-mono text-xs font-semibold text-lime hover:bg-lime hover:text-black">
                  Apply
                </button>
              </form>

              <dl className="mt-6 space-y-3 border-t border-line pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="font-mono">{formatPKR(subtotal)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-lime">
                    <dt>Coupon ({appliedCode})</dt>
                    <dd className="font-mono">−{formatPKR(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-muted">Delivery</dt>
                  <dd className="font-mono text-xs text-muted">
                    {subtotal >= 250_000 ? "FREE (Order > 2.5 Lac)" : "Calculated at checkout"}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-line pt-3">
                  <dt className="font-display text-lg font-bold">Total</dt>
                  <dd className="text-right">
                    <span className="font-mono text-2xl font-bold text-lime">{formatPKR(finalTotal)}</span>
                    <span className="block font-mono text-xs text-muted">{formatLac(finalTotal)}</span>
                  </dd>
                </div>
              </dl>

              <Link
                href={`/checkout${appliedCode ? `?coupon=${appliedCode}` : ""}`}
                className="btn-lime mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-full font-semibold"
              >
                Proceed to Checkout <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </aside>
          </div>
        )}
      </div>
    </PageShell>
  );
}
