"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowUpRight, MessageCircle, Package, ShoppingBag, TrendingUp } from "lucide-react";
import type { ActivityLog, Order, Product } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, formatPKR, initialSeed } from "@/lib/adminApi";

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
  topProducts: Product[];
  logs: ActivityLog[];
}

const revenueSeries = [180, 240, 195, 310, 420, 380, 510, 460, 620, 540, 690, 779];

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData>({
    metrics: {
      revenueTotal: initialSeed.orders.reduce((s, o) => s + o.total, 0),
      ordersCount: initialSeed.orders.length,
      pendingCod: initialSeed.orders.filter((o) => !o.codVerified).length,
      lowStockCount: initialSeed.products.filter((p) => p.stock <= 5).length,
      activeProducts: initialSeed.products.length,
      pendingReviews: initialSeed.reviews.filter((r) => r.status === "PENDING").length,
    },
    lowStock: initialSeed.products.filter((p) => p.stock <= 5),
    recentOrders: initialSeed.orders,
    topProducts: initialSeed.products.slice(0, 5),
    logs: initialSeed.activityLogs,
  });

  useEffect(() => {
    adminFetch<DashboardData>("/admin/dashboard")
      .then(setData)
      .catch(() => {});
  }, []);

  const kpis = [
    { label: "Total Revenue", val: formatPKR(data.metrics.revenueTotal), sub: "Active orders pipeline", icon: TrendingUp },
    { label: "Total Orders", val: String(data.metrics.ordersCount), sub: `${data.metrics.pendingCod} COD pending check`, icon: ShoppingBag },
    { label: "Active Catalog", val: String(data.metrics.activeProducts), sub: `${data.metrics.pendingReviews} reviews waiting`, icon: Package },
    { label: "Low Stock Alerts", val: String(data.metrics.lowStockCount), sub: "5 units or fewer", icon: AlertTriangle },
  ];

  const maxRev = Math.max(...revenueSeries);

  return (
    <AdminShell
      title="Dashboard"
      subtitle="Live store pulse across Peshawar, Nowshera & nationwide COD"
      actions={
        <Link href="/products/new" className="btn-lime rounded-full px-5 py-2 text-xs font-semibold">
          + Add Product
        </Link>
      }
    >
      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="panel p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase text-muted">{k.label}</span>
                <Icon size={18} className="text-lime" />
              </div>
              <p className="mt-3 font-mono text-2xl font-bold text-fg">{k.val}</p>
              <p className="mt-1 font-mono text-xs text-lime">{k.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Revenue chart + Top products */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="panel p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-xs uppercase text-lime">Revenue Velocity (12 Days · PKR k)</p>
              <h2 className="mt-1 font-display text-xl font-bold">Store Sales Trend</h2>
            </div>
            <span className="rounded-full border border-lime/40 bg-lime/10 px-3 py-1 font-mono text-xs text-lime">+24% vs prev</span>
          </div>
          <div className="mt-6 flex h-48 items-end gap-2">
            {revenueSeries.map((val, idx) => (
              <div key={idx} className="group flex flex-1 flex-col items-center gap-2">
                <div className="relative flex h-40 w-full items-end overflow-hidden rounded-lg bg-bg/70 p-0.5">
                  <div
                    className="w-full rounded-md bg-gradient-to-t from-lime/40 to-lime shadow-[0_0_12px_rgb(255_46_84/0.35)] transition-all group-hover:brightness-110"
                    style={{ height: `${Math.round((val / maxRev) * 100)}%` }}
                  />
                </div>
                <span className="font-mono text-[10px] text-muted">D{idx + 1}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Low Stock Alerts</h2>
            <Link href="/inventory" className="font-mono text-xs text-lime hover:underline">Manage →</Link>
          </div>
          <ul className="mt-4 space-y-3">
            {data.lowStock.slice(0, 5).map((p) => (
              <li key={p.id} className="flex items-center justify-between rounded-xl border border-line bg-bg/70 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{p.name}</p>
                  <p className="font-mono text-[11px] text-muted">{p.sku}</p>
                </div>
                <span className={`ml-3 shrink-0 rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${p.stock === 0 ? "bg-red-500/20 text-red-400" : "bg-amber-500/20 text-amber-300"}`}>
                  {p.stock} left
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recent orders + activity log */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <h2 className="font-display text-xl font-bold">Recent Orders</h2>
            <Link href="/orders" className="font-mono text-xs text-lime hover:underline">All orders →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line font-mono text-[11px] uppercase text-muted">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-raised/40">
                    <td className="px-5 py-3 font-mono font-bold text-lime">{o.orderNumber}</td>
                    <td className="px-5 py-3">
                      <p className="font-medium">{o.customerName}</p>
                      <p className="font-mono text-[11px] text-muted">{o.city}</p>
                    </td>
                    <td className="px-5 py-3">
                      <span className="rounded-full border border-lime/40 bg-lime/10 px-2.5 py-0.5 font-mono text-[11px] text-lime">
                        {o.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-mono font-semibold">{formatPKR(o.total)}</td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={`https://wa.me/${o.phone.replace(/\D/g, "").replace(/^0/, "92")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp ${o.customerName}`}
                          className="grid h-8 w-8 place-items-center rounded-full border border-line text-lime hover:border-lime"
                        >
                          <MessageCircle size={14} />
                        </a>
                        <Link href={`/orders/${o.orderNumber}`} className="grid h-8 w-8 place-items-center rounded-full border border-line hover:border-lime">
                          <ArrowUpRight size={14} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Audit Log</h2>
            <Link href="/settings" className="font-mono text-xs text-lime hover:underline">Full log →</Link>
          </div>
          <ul className="mt-4 space-y-3">
            {data.logs.map((l) => (
              <li key={l.id} className="rounded-xl border border-line bg-bg/70 p-3 text-xs">
                <div className="flex justify-between font-mono text-[10px] text-lime">
                  <span>{l.actor} · {l.action}</span>
                  <span className="text-muted">{l.createdAt}</span>
                </div>
                <p className="mt-1 font-medium text-fg">{l.entity}</p>
                <p className="text-muted">{l.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AdminShell>
  );
}
