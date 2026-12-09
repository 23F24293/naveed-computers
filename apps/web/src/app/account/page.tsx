"use client";

import Link from "next/link";
import { LogOut, Package, User } from "lucide-react";
import PageShell from "@/components/PageShell";
import { useStore } from "@/context/StoreContext";
import { formatPKR } from "@/lib/format";

export default function AccountPage() {
  const { customer, logoutCustomer, orders, wishlist } = useStore();

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-5">
        <div className="glow-card mb-8 flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-lime text-black">
              <User size={26} aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold">{customer ? customer.name : "Guest Account"}</h1>
              <p className="font-mono text-xs text-muted">
                {customer ? `${customer.phone} · ${customer.city}` : "Sign in to sync your builds and orders"}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link href="/wishlist" className="rounded-full border border-line px-4 py-2 font-mono text-xs hover:border-lime hover:text-lime">
              Wishlist ({wishlist.length})
            </Link>
            {customer ? (
              <button
                onClick={logoutCustomer}
                className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 font-mono text-xs text-muted hover:border-red-400 hover:text-red-400"
              >
                <LogOut size={14} /> Sign out
              </button>
            ) : (
              <Link href="/login" className="btn-lime rounded-full px-5 py-2 text-xs font-semibold">
                Sign In
              </Link>
            )}
          </div>
        </div>

        <h2 className="mb-4 flex items-center gap-2 font-display text-2xl font-bold">
          <Package size={20} className="text-lime" aria-hidden="true" /> Recent Orders ({orders.length})
        </h2>

        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="glow-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
                <div>
                  <span className="font-mono text-xs text-lime">{o.orderNumber}</span>
                  <p className="font-semibold">{o.customerName} · {o.city}</p>
                  <p className="font-mono text-xs text-muted">{o.createdAt.slice(0, 10)} · {o.paymentMethod}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="rounded-full border border-lime/40 bg-lime/10 px-3 py-1 font-mono text-xs text-lime">
                    {o.status}
                  </span>
                  <span className="font-mono text-lg font-bold">{formatPKR(o.total)}</span>
                  <Link href={`/track-order?order=${o.orderNumber}`} className="rounded-full border border-line px-4 py-1.5 font-mono text-xs hover:border-lime hover:text-lime">
                    Track →
                  </Link>
                </div>
              </div>
              <ul className="mt-3 space-y-1 text-sm text-muted">
                {o.items.map((it) => (
                  <li key={it.itemSlug} className="flex justify-between">
                    <span>{it.title} × {it.qty}</span>
                    <span className="font-mono text-fg">{formatPKR(it.price * it.qty)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
