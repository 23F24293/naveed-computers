"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, MessageCircle, PackageSearch } from "lucide-react";
import PageShell from "@/components/PageShell";
import { useStore } from "@/context/StoreContext";
import { formatPKR, whatsappLink } from "@/lib/format";

function ConfirmedInner() {
  const sp = useSearchParams();
  const orderNum = sp.get("order") || "NC-1042";
  const { orders } = useStore();
  const order = orders.find((o) => o.orderNumber === orderNum);

  return (
    <div className="mx-auto max-w-2xl px-5 py-8">
      <div className="glow-card p-8 text-center sm:p-10">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full border border-lime/60 bg-lime/15 text-lime shadow-[0_0_32px_rgb(124_92_255/0.4)]">
          <CheckCircle2 size={42} aria-hidden="true" />
        </div>
        <p className="mt-6 font-mono text-xs uppercase tracking-[0.25em] text-lime">Order Received</p>
        <h1 className="mt-2 font-display text-4xl font-bold">Thank you for your order!</h1>
        <p className="mt-2 text-muted">
          Your order <span className="font-mono font-bold text-fg">{orderNum}</span> is queued for verification.
        </p>

        {order && (
          <div className="mt-6 rounded-2xl border border-line bg-bg/70 p-5 text-left text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Customer</span>
              <span className="font-medium">{order.customerName} ({order.city})</span>
            </div>
            <div className="mt-2 flex justify-between">
              <span className="text-muted">Payment</span>
              <span className="font-mono text-lime">{order.paymentMethod}</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-line pt-2">
              <span className="text-muted">Total Payable</span>
              <span className="font-mono text-lg font-bold text-lime">{formatPKR(order.total)}</span>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={`/track-order?order=${encodeURIComponent(orderNum)}`} className="btn-lime inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
            <PackageSearch size={16} aria-hidden="true" /> Track Order
          </Link>
          <a
            href={whatsappLink(`Hi Naveed Computers, I just placed order ${orderNum}. Please confirm dispatch.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-semibold hover:border-lime hover:text-lime"
          >
            <MessageCircle size={16} className="text-lime" aria-hidden="true" /> Confirm on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

export default function OrderConfirmedPage() {
  return (
    <PageShell>
      <Suspense fallback={<div className="mx-auto max-w-2xl px-5 text-muted">Loading order details...</div>}>
        <ConfirmedInner />
      </Suspense>
    </PageShell>
  );
}
