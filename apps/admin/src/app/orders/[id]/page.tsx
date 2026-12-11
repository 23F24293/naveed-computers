"use client";

import { use, useEffect, useState } from "react";
import { MessageCircle, Printer } from "lucide-react";
import type { Order, OrderStatus } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, formatPKR, initialSeed } from "@/lib/adminApi";
import { useToast } from "@/components/ui";

const FLOW: OrderStatus[] = ["NEW", "CONFIRMED", "BUILDING", "TESTING", "SHIPPED", "DELIVERED", "RETURNED"];

export default function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const toast = useToast();
  const [order, setOrder] = useState<Order | null>(
    () => initialSeed.orders.find((o) => o.orderNumber === id || o.id === id) ?? null
  );
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    adminFetch<{ order: Order }>(`/admin/orders/${id}`).then((d) => setOrder(d.order)).catch(() => {});
  }, [id]);

  if (!order) return <AdminShell title="Order Detail"><div className="panel p-6">Order not found</div></AdminShell>;

  const updateOrder = async (patch: Partial<Order>) => {
    const prev = order;
    setOrder({ ...order, ...patch });
    try {
      await adminFetch(`/admin/orders/${order.id}`, { method: "PUT", body: JSON.stringify(patch) });
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 1800);
    } catch (err) {
      setOrder(prev);
      toast(`Couldn't update the order: ${err instanceof Error ? err.message : "API unavailable"}`, "error");
    }
  };

  const waUrl = `https://wa.me/${order.phone.replace(/\D/g, "").replace(/^0/, "92")}?text=${encodeURIComponent(
    `Assalam o Alaikum ${order.customerName}, update on your Naveed Computers order ${order.orderNumber}: status is ${order.status}${order.trackingNumber ? ` (Tracking: ${order.trackingNumber})` : ""}.`
  )}`;

  return (
    <AdminShell
      title={`Order ${order.orderNumber}`}
      subtitle={`${order.customerName} · ${order.city}`}
      actions={
        <>
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-lime px-4 py-2 font-mono text-xs text-lime hover:bg-lime hover:text-black">
            <MessageCircle size={14} /> WhatsApp Customer
          </a>
          <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 font-mono text-xs hover:border-lime">
            <Printer size={14} /> Print Invoice
          </button>
        </>
      }
    >
      {savedMsg && <div className="mb-4 rounded-xl border border-lime/40 bg-lime/10 px-4 py-2 font-mono text-xs text-lime">Order updated!</div>}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <div className="panel p-6">
            <h2 className="font-display text-lg font-bold">Pipeline Status</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {FLOW.map((st) => (
                <button
                  key={st}
                  onClick={() => updateOrder({ status: st })}
                  className={`rounded-full border px-4 py-2 font-mono text-xs font-semibold transition ${
                    order.status === st ? "border-lime bg-lime text-black" : "border-line text-muted hover:border-lime"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="panel p-6">
            <h2 className="font-display text-lg font-bold">Line Items</h2>
            <ul className="mt-4 divide-y divide-line">
              {order.items.map((it) => (
                <li key={it.itemSlug} className="flex justify-between py-3 text-sm">
                  <span>{it.title} × {it.qty}</span>
                  <span className="font-mono font-semibold">{formatPKR(it.price * it.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1.5 border-t border-line pt-4 font-mono text-xs">
              <div className="flex justify-between text-muted"><span>Subtotal</span><span>{formatPKR(order.subtotal)}</span></div>
              <div className="flex justify-between text-muted"><span>Delivery</span><span>{formatPKR(order.deliveryFee)}</span></div>
              <div className="flex justify-between text-base font-bold text-lime"><span>Total</span><span>{formatPKR(order.total)}</span></div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="panel space-y-4 p-6">
            <h2 className="font-display text-lg font-bold">Dispatch & COD Verification</h2>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-bg p-3 text-sm">
              <span>COD / Payment Verified by Call</span>
              <input
                type="checkbox"
                checked={order.codVerified}
                onChange={(e) => updateOrder({ codVerified: e.target.checked })}
                className="h-4 w-4 accent-lime"
              />
            </label>
            <div>
              <label className="mb-1 block text-xs text-muted">Courier</label>
              <input
                value={order.courier || ""}
                onChange={(e) => setOrder({ ...order, courier: e.target.value })}
                onBlur={() => updateOrder({ courier: order.courier })}
                placeholder="TCS / Leopards / Rider"
                className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted">Tracking Number</label>
              <input
                value={order.trackingNumber || ""}
                onChange={(e) => setOrder({ ...order, trackingNumber: e.target.value })}
                onBlur={() => updateOrder({ trackingNumber: order.trackingNumber })}
                placeholder="TCS-12345678"
                className="w-full rounded-xl border border-line bg-bg px-3 py-2 font-mono text-sm"
              />
            </div>
            <div className="rounded-xl border border-line bg-bg/60 p-3 text-xs text-muted">
              <p className="font-semibold text-fg">Shipping Address</p>
              <p className="mt-1">{order.address}, {order.city}</p>
              <p className="mt-1 font-mono text-lime">{order.phone}</p>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
