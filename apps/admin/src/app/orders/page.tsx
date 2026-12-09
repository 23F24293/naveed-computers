"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Order, OrderStatus } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, formatPKR, initialSeed } from "@/lib/adminApi";

const STATUSES: ("ALL" | OrderStatus)[] = ["ALL", "NEW", "CONFIRMED", "BUILDING", "TESTING", "SHIPPED", "DELIVERED", "RETURNED"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>(initialSeed.orders);
  const [filter, setFilter] = useState<"ALL" | OrderStatus>("ALL");

  useEffect(() => {
    adminFetch<{ items: Order[] }>("/admin/orders").then((d) => setOrders(d.items)).catch(() => {});
  }, []);

  const list = useMemo(() => (filter === "ALL" ? orders : orders.filter((o) => o.status === filter)), [orders, filter]);

  return (
    <AdminShell title="Orders" subtitle="Manage COD verification, build status, and courier tracking">
      <div className="mb-5 flex flex-wrap gap-2">
        {STATUSES.map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`rounded-full border px-3.5 py-1.5 font-mono text-xs transition ${
              filter === st ? "border-lime bg-lime font-semibold text-black" : "border-line text-muted hover:border-lime"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line font-mono text-[11px] uppercase text-muted">
              <tr>
                <th className="p-4">Order #</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Status</th>
                <th className="p-4">Total</th>
                <th className="p-4 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((o) => (
                <tr key={o.id} className="hover:bg-raised/40">
                  <td className="p-4 font-mono font-bold text-lime">{o.orderNumber}</td>
                  <td className="p-4">
                    <p className="font-medium">{o.customerName}</p>
                    <p className="font-mono text-xs text-muted">{o.phone} · {o.city}</p>
                  </td>
                  <td className="p-4 font-mono text-xs">
                    {o.paymentMethod} {o.codVerified ? "✓" : "(Pending check)"}
                  </td>
                  <td className="p-4">
                    <span className="rounded-full border border-lime/40 bg-lime/10 px-2.5 py-0.5 font-mono text-xs text-lime">
                      {o.status}
                    </span>
                  </td>
                  <td className="p-4 font-mono font-bold">{formatPKR(o.total)}</td>
                  <td className="p-4 text-right">
                    <Link href={`/orders/${o.orderNumber}`} className="rounded-full border border-line px-4 py-1.5 font-mono text-xs hover:border-lime hover:text-lime">
                      Open →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
