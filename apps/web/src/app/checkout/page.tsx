"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Banknote, Building2, CheckCircle2, ShieldCheck, Smartphone, Upload } from "lucide-react";
import { initialSeed, type Order, type PaymentMethod } from "@naveed/shared";
import PageShell from "@/components/PageShell";
import { useStore } from "@/context/StoreContext";
import { API_BASE } from "@/lib/api";
import { formatLac, formatPKR } from "@/lib/format";

function CheckoutInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const { cart, subtotal, clearCart, recordOrder, customer, showToast } = useStore();

  const [name, setName] = useState(customer?.name || "");
  const [phone, setPhone] = useState(customer?.phone || "");
  const [email, setEmail] = useState(customer?.email || "");
  const [city, setCity] = useState(customer?.city || initialSeed.cities[0].city);
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [receiptFile, setReceiptFile] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState(sp.get("coupon") || "");
  const [submitting, setSubmitting] = useState(false);

  const cityMeta = initialSeed.cities.find((c) => c.city === city) ?? initialSeed.cities[0];
  const deliveryFee = subtotal >= 250_000 ? 0 : cityMeta.fee;

  const discount = useMemo(() => {
    const code = couponCode.trim().toUpperCase();
    const c = initialSeed.coupons.find((cp) => cp.code === code && cp.active);
    if (!c || subtotal < c.minOrder) return 0;
    return c.type === "PERCENT" ? Math.round((subtotal * c.value) / 100) : c.value;
  }, [couponCode, subtotal]);

  const total = Math.max(0, subtotal + deliveryFee - discount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);

    const payload = {
      customerName: name,
      phone,
      email: email || undefined,
      city,
      address,
      paymentMethod,
      couponCode: couponCode.trim() || undefined,
      notes: notes || undefined,
      items: cart.map((i) => ({
        itemType: i.itemType,
        itemSlug: i.slug,
        title: i.title,
        price: i.price,
        qty: i.qty,
      })),
    };

    let createdOrder: Order | null = null;
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        createdOrder = data.order;
      }
    } catch {
      // fallback offline mode
    }

    if (!createdOrder) {
      const now = new Date().toISOString();
      createdOrder = {
        id: `ord-${Date.now()}`,
        orderNumber: `NC-${Math.floor(1050 + Math.random() * 8900)}`,
        customerName: name,
        phone,
        email,
        city,
        address,
        paymentMethod,
        codVerified: false,
        courier: city.includes("Peshawar") || city.includes("Nowshera") ? "Rider Dispatch" : "TCS",
        couponCode: couponCode || undefined,
        subtotal,
        deliveryFee,
        discount,
        total,
        status: "NEW",
        notes,
        items: payload.items,
        createdAt: now,
        updatedAt: now,
      };
    }

    recordOrder(createdOrder);
    clearCart();
    showToast(`Order ${createdOrder.orderNumber} placed!`);
    router.push(`/order-confirmed?order=${encodeURIComponent(createdOrder.orderNumber)}`);
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-12 text-center">
        <div className="glow-card p-10">
          <h1 className="font-display text-3xl font-bold">Nothing in your cart to checkout</h1>
          <Link href="/shop" className="btn-lime mt-6 inline-block rounded-full px-6 py-3 text-sm font-semibold">
            Return to Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-5">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">Fast Pakistan Checkout</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Complete Your Order</h1>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-6">
          {/* Step 1: Contact */}
          <section className="glow-card p-6">
            <h2 className="font-display text-xl font-bold">
              <span className="mr-2 font-mono text-lime">01</span> Contact Details
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs text-muted">Full Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Hamza Afridi"
                  className="w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm outline-none focus:border-lime"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-muted">Mobile / WhatsApp Number *</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  className="w-full rounded-xl border border-line bg-bg px-4 py-3 font-mono text-sm outline-none focus:border-lime"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs text-muted">Email (optional, for invoice)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm outline-none focus:border-lime"
                />
              </div>
            </div>
          </section>

          {/* Step 2: City & Address */}
          <section className="glow-card p-6">
            <h2 className="font-display text-xl font-bold">
              <span className="mr-2 font-mono text-lime">02</span> Delivery Address
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs text-muted">City / Region *</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm outline-none focus:border-lime"
                >
                  {initialSeed.cities.map((c) => (
                    <option key={c.id} value={c.city}>
                      {c.city} ({c.eta})
                    </option>
                  ))}
                </select>
              </div>
              <div className="rounded-xl border border-line bg-bg/70 px-4 py-2.5 font-mono text-xs">
                <span className="block text-muted">Estimated Arrival</span>
                <span className="text-lime">{cityMeta.eta}</span>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs text-muted">Complete Street Address *</label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House #, Street, Sector / Phase, Landmark..."
                  className="w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm outline-none focus:border-lime"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs text-muted">Build / Delivery Notes (optional)</label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Send Valorant FPS & stress test video on WhatsApp"
                  className="w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm outline-none focus:border-lime"
                />
              </div>
            </div>
          </section>

          {/* Step 3: Payment */}
          <section className="glow-card p-6">
            <h2 className="font-display text-xl font-bold">
              <span className="mr-2 font-mono text-lime">03</span> Payment Method
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                { id: "COD" as const, label: "Cash on Delivery", sub: `Up to ${formatLac(cityMeta.codLimit)}`, icon: Banknote },
                { id: "BANK_TRANSFER" as const, label: "Bank Transfer", sub: "IBAN / Raast", icon: Building2 },
                { id: "JAZZCASH" as const, label: "JazzCash / Easypaisa", sub: "Instant mobile wallet", icon: Smartphone },
              ].map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      active ? "border-lime bg-lime/10" : "border-line bg-bg/60 hover:border-lime/50"
                    }`}
                  >
                    <Icon size={20} className={active ? "text-lime" : "text-muted"} aria-hidden="true" />
                    <p className="mt-2 font-semibold text-sm">{m.label}</p>
                    <p className="font-mono text-[11px] text-muted">{m.sub}</p>
                  </button>
                );
              })}
            </div>

            {paymentMethod === "BANK_TRANSFER" && (
              <div className="mt-4 rounded-2xl border border-lime/40 bg-bg/70 p-4 text-sm">
                <p className="font-mono text-xs text-lime">{initialSeed.settings.bankDetails}</p>
                <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-line px-4 py-3 text-xs text-muted hover:border-lime">
                  <Upload size={15} className="text-lime" aria-hidden="true" />
                  <span>{receiptFile ? `Attached: ${receiptFile}` : "Upload transfer screenshot (optional — or send on WhatsApp)"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setReceiptFile(e.target.files?.[0]?.name || null)}
                  />
                </label>
              </div>
            )}
          </section>
        </div>

        {/* Sticky summary */}
        <aside className="glow-card h-fit p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-bold">Order Summary ({cart.length})</h2>
          <ul className="mt-4 divide-y divide-line">
            {cart.map((item) => (
              <li key={item.slug} className="flex justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="font-mono text-xs text-muted">Qty {item.qty}</p>
                </div>
                <span className="shrink-0 font-mono font-semibold">{formatPKR(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4">
            <input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Promo code (NAVEED5K / KPKPRO5)"
              className="w-full rounded-xl border border-line bg-bg px-4 py-2.5 font-mono text-xs uppercase outline-none focus:border-lime"
            />
          </div>

          <dl className="mt-5 space-y-2.5 border-t border-line pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="font-mono">{formatPKR(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Delivery ({city})</dt>
              <dd className="font-mono text-lime">{deliveryFee === 0 ? "FREE" : formatPKR(deliveryFee)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-lime">
                <dt>Discount</dt>
                <dd className="font-mono">−{formatPKR(discount)}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-line pt-3">
              <dt className="font-display text-lg font-bold">Payable Total</dt>
              <dd className="font-mono text-2xl font-bold text-lime">{formatPKR(total)}</dd>
            </div>
          </dl>

          <button type="submit" disabled={submitting} className="btn-lime mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-full font-semibold">
            <CheckCircle2 size={18} aria-hidden="true" /> {submitting ? "Confirming..." : "Place Order"}
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
            <ShieldCheck size={14} className="text-lime" aria-hidden="true" /> WhatsApp confirmation call before dispatch
          </p>
        </aside>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <PageShell>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-5 text-muted">Loading checkout...</div>}>
        <CheckoutInner />
      </Suspense>
    </PageShell>
  );
}
