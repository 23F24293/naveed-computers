"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Boxes, MessageCircle, Package, PackageCheck, ShoppingBag, Star, Wallet } from "lucide-react";
import type { ActivityLog, Order, Product } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { EmptyState, ProductThumb, StockBadge, useToast } from "@/components/ui";
import { adminFetch, formatPKR } from "@/lib/adminApi";

interface DashboardData {
  metrics: {
    revenueTotal: number;
    ordersCount: number;
    pendingCod: number;
    lowStockCount: number;
    activeProducts: number;
    pendingReviews: number;
  };
  lowStock: Product[];
  recentOrders: Order[];
  logs: ActivityLog[];
}

const ORDER_TONE: Record<string, string> = {
  NEW: "text-lime border-lime/40 bg-lime/10",
  CONFIRMED: "text-cyan border-cyan/40 bg-cyan/10",
  BUILDING: "text-warn border-warn/40 bg-warn/10",
  TESTING: "text-warn border-warn/40 bg-warn/10",
  SHIPPED: "text-cyan border-cyan/40 bg-cyan/10",
  DELIVERED: "text-ok border-ok/40 bg-ok/10",
  RETURNED: "text-danger border-danger/40 bg-danger/10",
};

export default function AdminDashboardPage() {
  const toast = useToast();
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    adminFetch<DashboardData>("/admin/dashboard")
      .then(setData)
      .catch((e) => toast(`Couldn't load the dashboard: ${e instanceof Error ? e.message : "API unavailable"}`, "error"));
  }, [toast]);

  const m = data?.metrics;
  const outCount = data?.lowStock.filter((p) => p.stock <= 0).length ?? 0;
  const lowCount = (data?.lowStock.length ?? 0) - outCount;

  const cards = [
    { label: "Revenue", value: m ? formatPKR(m.revenueTotal) : "—", note: "All orders except returns", icon: Wallet, href: "/orders" },
    { label: "Orders", value: m ? String(m.ordersCount) : "—", note: m ? `${m.pendingCod} COD to confirm` : "", icon: ShoppingBag, href: "/orders" },
    { label: "Products live", value: m ? String(m.activeProducts) : "—", note: m ? `${m.pendingReviews} reviews to approve` : "", icon: Package, href: "/products" },
    {
      label: "Stock alerts",
      value: m ? String(m.lowStockCount) : "—",
      note: m ? (m.lowStockCount === 0 ? "Everything is stocked" : `${outCount} sold out · ${lowCount} low`) : "",
      icon: AlertTriangle,
      href: "/inventory",
      alert: (m?.lowStockCount ?? 0) > 0,
    },
  ];

  return (
    <AdminShell
      title="Dashboard"
      subtitle="Today at a glance"
      actions={
        <Link href="/products/new" className="btn-lime inline-flex h-9 items-center px-4 text-xs">
          + Add product
        </Link>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.label} href={c.href} className={`panel group block p-5 transition hover:border-lime ${c.alert ? "border-warn/50" : ""}`}>
              <div className="flex items-center justify-between text-sm text-muted">
                {c.label}
                <Icon size={18} className={c.alert ? "text-warn" : "text-lime"} aria-hidden="true" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold">{c.value}</p>
              <p className={`mt-1 text-xs ${c.alert ? "text-warn" : "text-muted"}`}>{c.note}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Recent orders */}
        <section className="panel">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="font-semibold">Recent orders</h2>
            <Link href="/orders" className="inline-flex items-center gap-1 text-xs text-lime hover:underline">
              All orders <ArrowRight size={13} />
            </Link>
          </div>
          {data && data.recentOrders.length === 0 ? (
            <EmptyState icon={<ShoppingBag size={22} />} title="No orders yet" />
          ) : (
            <ul className="divide-y divide-line">
              {(data?.recentOrders ?? []).map((o) => (
                <li key={o.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <Link href={`/orders/${o.orderNumber}`} className="font-mono text-sm font-bold text-lime hover:underline">
                      {o.orderNumber}
                    </Link>
                    <p className="truncate text-sm">
                      {o.customerName} <span className="text-muted">· {o.city}</span>
                    </p>
                  </div>
                  <span className={`border px-2 py-0.5 font-mono text-[11px] ${ORDER_TONE[o.status] ?? "text-muted border-line"}`}>{o.status}</span>
                  <span className="w-28 text-right font-mono text-sm font-semibold">{formatPKR(o.total)}</span>
                  <a
                    href={`https://wa.me/${o.phone.replace(/\D/g, "").replace(/^0/, "92")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`WhatsApp ${o.customerName}`}
                    title="WhatsApp customer"
                    className="btn-ghost grid h-8 w-8 place-items-center text-ok"
                  >
                    <MessageCircle size={14} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Stock reminders */}
        <section className="panel">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="flex items-center gap-2 font-semibold">
              <Boxes size={16} className="text-warn" aria-hidden="true" /> Needs restocking
            </h2>
            <Link href="/inventory" className="inline-flex items-center gap-1 text-xs text-lime hover:underline">
              Stock alerts <ArrowRight size={13} />
            </Link>
          </div>
          {data && data.lowStock.length === 0 ? (
            <EmptyState icon={<PackageCheck size={22} className="text-ok" />} title="All stocked up" />
          ) : (
            <ul className="divide-y divide-line">
              {(data?.lowStock ?? [])
                .slice()
                .sort((a, b) => a.stock - b.stock)
                .slice(0, 6)
                .map((p) => (
                  <li key={p.id} className="flex items-center gap-3 px-5 py-2.5">
                    <ProductThumb product={p} size={36} />
                    <Link href={`/products/${p.id}`} className="min-w-0 flex-1 truncate text-sm hover:text-lime">
                      {p.name}
                    </Link>
                    <StockBadge stock={p.stock} />
                  </li>
                ))}
            </ul>
          )}
        </section>
      </div>

      {/* Activity */}
      <section className="panel mt-6">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="flex items-center gap-2 font-semibold">
            <Star size={16} className="text-lime" aria-hidden="true" /> Recent activity
          </h2>
          <Link href="/settings" className="inline-flex items-center gap-1 text-xs text-lime hover:underline">
            Full log <ArrowRight size={13} />
          </Link>
        </div>
        <ul className="divide-y divide-line">
          {(data?.logs ?? []).map((l) => (
            <li key={l.id} className="flex flex-wrap items-baseline gap-x-3 px-5 py-2.5 text-sm">
              <span className="w-32 shrink-0 font-mono text-[11px] text-muted">{l.createdAt}</span>
              <span className="font-medium">{l.actor}</span>
              <span className="text-muted">{l.entity}</span>
              <span className="text-muted">— {l.detail}</span>
            </li>
          ))}
        </ul>
      </section>
    </AdminShell>
  );
}
