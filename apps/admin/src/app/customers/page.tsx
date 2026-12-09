"use client";

import { useEffect, useState } from "react";
import type { Customer } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, formatPKR, initialSeed } from "@/lib/adminApi";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>(initialSeed.customers);

  useEffect(() => {
    adminFetch<{ items: Customer[] }>("/admin/customers").then((d) => setCustomers(d.items)).catch(() => {});
  }, []);

  return (
    <AdminShell title="Customers" subtitle={`${customers.length} verified buyers`}>
      <div className="panel overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line font-mono text-[11px] uppercase text-muted">
            <tr>
              <th className="p-4">Customer</th>
              <th className="p-4">Phone</th>
              <th className="p-4">City</th>
              <th className="p-4">Orders</th>
              <th className="p-4">Total Spend</th>
              <th className="p-4">Last Order</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {customers.map((c) => (
              <tr key={c.id}>
                <td className="p-4 font-semibold">{c.name}</td>
                <td className="p-4 font-mono text-xs text-lime">{c.phone}</td>
                <td className="p-4 text-muted">{c.city}</td>
                <td className="p-4 font-mono">{c.ordersCount}</td>
                <td className="p-4 font-mono font-bold">{formatPKR(c.totalSpent)}</td>
                <td className="p-4 font-mono text-xs text-muted">{c.lastOrderAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
