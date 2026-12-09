"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Cpu, PackageCheck, Search, ShieldCheck, Truck } from "lucide-react";
import { initialSeed, type Order, type OrderStatus } from "@naveed/shared";
import PageShell from "@/components/PageShell";
import { useStore } from "@/context/StoreContext";
import { API_BASE } from "@/lib/api";
import { formatPKR } from "@/lib/format";

const STEPS: { key: OrderStatus; label: string; icon: typeof Check }[] = [
  { key: "NEW", label: "Order Placed", icon: Check },
  { key: "CONFIRMED", label: "COD Verified", icon: ShieldCheck },
  { key: "BUILDING", label: "Assembling", icon: Cpu },
  { key: "TESTING", label: "24h Stress Test", icon: Cpu },
  { key: "SHIPPED", label: "Shipped", icon: Truck },
  { key: "DELIVERED", label: "Delivered", icon: PackageCheck },
];

function TrackInner() {
  const sp = useSearchParams();
  const { orders } = useStore();
  const [orderNum, setOrderNum] = useState(sp.get("order") || "NC-1042");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<Order | null>(() => {
    const initial = sp.get("order") || "NC-1042";
    return orders.find((o) => o.orderNumber === initial) ?? initialSeed.orders[0];
  });
  const [error, setError] = useState<string | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const num = orderNum.trim().toUpperCase();
    try {
      const res = await fetch(`${API_BASE}/orders/track?orderNumber=${encodeURIComponent(num)}&phone=${encodeURIComponent(phone)}`);
      if (res.ok) {
        const data = await res.json();
        setResult(data.order);
        return;
      }
    } catch {
      // fallback local
    }
    const local = [...orders, ...initialSeed.orders].find((o) => o.orderNumber.toUpperCase() === num);
    if (!local) {
      setResult(null);
      setError("No order found with that number. Try NC-1042, NC-1041, or NC-1040.");
      return;
    }
    setResult(local);
  };

  const activeIndex = result ? STEPS.findIndex((s) => s.key === result.status) : -1;

  return (
    <div className="mx-auto max-w-4xl px-5">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">Live Dispatch Pipeline</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Track Your Order</h1>
      <p className="mt-2 text-muted">Enter your Order ID (e.g. NC-1042) to view build, 24h test, and courier tracking status.</p>

      <form onSubmit={handleLookup} className="glow-card mt-6 grid gap-3 p-4 sm:grid-cols-[1fr_1fr_auto]">
        <input
          required
          value={orderNum}
          onChange={(e) => setOrderNum(e.target.value)}
          placeholder="Order ID (e.g. NC-1042)"
          className="rounded-xl border border-line bg-bg px-4 py-3 font-mono text-sm uppercase outline-none focus:border-lime"
        />
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone (optional)"
          className="rounded-xl border border-line bg-bg px-4 py-3 font-mono text-sm outline-none focus:border-lime"
        />
        <button type="submit" className="btn-lime inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
          <Search size={16} aria-hidden="true" /> Track
        </button>
      </form>

      {error && <p className="mt-4 rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">{error}</p>}

      {result && (
        <div className="glow-card mt-8 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
            <div>
              <p className="font-mono text-xs text-lime">ORDER {result.orderNumber}</p>
              <h2 className="mt-1 font-display text-2xl font-bold">{result.customerName} · {result.city}</h2>
            </div>
            <div className="text-right font-mono text-xs">
              <p className="text-muted">Courier: <span className="text-fg">{result.courier || "Pending"}</span></p>
              {result.trackingNumber && <p className="mt-1 text-lime">Tracking: {result.trackingNumber}</p>}
            </div>
          </div>

          {/* Pipeline stepper */}
          <div className="my-8 grid grid-cols-2 gap-4 sm:grid-cols-6">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              const done = i <= activeIndex;
              const current = i === activeIndex;
              return (
                <div key={step.key} className="flex flex-col items-center text-center">
                  <div
                    className={`grid h-11 w-11 place-items-center rounded-full border transition ${
                      current
                        ? "border-lime bg-lime text-white shadow-[0_0_24px_#7c5cff]"
                        : done
                        ? "border-lime bg-lime/20 text-lime"
                        : "border-line bg-bg text-muted"
                    }`}
                  >
                    <Icon size={18} aria-hidden="true" />
                  </div>
                  <p className={`mt-2 font-mono text-[11px] ${done ? "text-fg font-semibold" : "text-muted"}`}>{step.label}</p>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl border border-line bg-bg/70 p-4">
            <p className="mb-2 font-mono text-xs uppercase text-muted">Items</p>
            {result.items.map((it) => (
              <div key={it.itemSlug} className="flex justify-between py-1 text-sm">
                <span>{it.title} × {it.qty}</span>
                <span className="font-mono font-semibold">{formatPKR(it.price * it.qty)}</span>
              </div>
            ))}
            <div className="mt-3 flex justify-between border-t border-line pt-3 font-mono font-bold">
              <span>Total</span>
              <span className="text-lime">{formatPKR(result.total)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <PageShell>
      <Suspense fallback={<div className="mx-auto max-w-4xl px-5 text-muted">Loading tracker...</div>}>
        <TrackInner />
      </Suspense>
    </PageShell>
  );
}
