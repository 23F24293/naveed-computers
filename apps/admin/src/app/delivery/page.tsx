"use client";

import { useEffect, useState } from "react";
import type { CityDelivery } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, initialSeed } from "@/lib/adminApi";

export default function DeliveryCitiesPage() {
  const [cities, setCities] = useState<CityDelivery[]>(initialSeed.cities);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    adminFetch<{ items: CityDelivery[] }>("/admin/cities").then((d) => setCities(d.items)).catch(() => {});
  }, []);

  const saveAll = async () => {
    try {
      await adminFetch("/admin/cities", { method: "PUT", body: JSON.stringify({ cities }) });
    } catch {
      // local
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <AdminShell
      title="Delivery Cities & Charges"
      subtitle="Control courier fees, delivery ETA, and COD ceilings across Pakistan"
      actions={
        <button onClick={saveAll} className="btn-lime rounded-full px-5 py-2 text-xs font-semibold">
          Save Delivery Matrix
        </button>
      }
    >
      {saved && <div className="mb-4 rounded-xl border border-lime/40 bg-lime/10 px-4 py-2 font-mono text-xs text-lime">Delivery matrix saved!</div>}
      <div className="panel overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line font-mono text-[11px] uppercase text-muted">
            <tr>
              <th className="p-4">City / Region</th>
              <th className="p-4">Delivery Fee (PKR)</th>
              <th className="p-4">Estimated Arrival</th>
              <th className="p-4">COD Limit (PKR)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {cities.map((c, idx) => (
              <tr key={c.id}>
                <td className="p-4 font-semibold">{c.city}</td>
                <td className="p-4">
                  <input
                    type="number"
                    value={c.fee}
                    onChange={(e) => {
                      const next = [...cities];
                      next[idx] = { ...c, fee: Number(e.target.value) };
                      setCities(next);
                    }}
                    className="w-28 rounded-lg border border-line bg-bg px-3 py-1.5 font-mono text-xs text-lime"
                  />
                </td>
                <td className="p-4">
                  <input
                    value={c.eta}
                    onChange={(e) => {
                      const next = [...cities];
                      next[idx] = { ...c, eta: e.target.value };
                      setCities(next);
                    }}
                    className="w-44 rounded-lg border border-line bg-bg px-3 py-1.5 font-mono text-xs"
                  />
                </td>
                <td className="p-4">
                  <input
                    type="number"
                    value={c.codLimit}
                    onChange={(e) => {
                      const next = [...cities];
                      next[idx] = { ...c, codLimit: Number(e.target.value) };
                      setCities(next);
                    }}
                    className="w-32 rounded-lg border border-line bg-bg px-3 py-1.5 font-mono text-xs"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
