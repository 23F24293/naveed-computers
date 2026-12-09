"use client";

import { useEffect, useState } from "react";
import type { ActivityLog, StoreSettings } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, initialSeed } from "@/lib/adminApi";

export default function SettingsPage() {
  const [settings, setSettings] = useState<StoreSettings>(initialSeed.settings);
  const [logs, setLogs] = useState<ActivityLog[]>(initialSeed.activityLogs);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    adminFetch<{ settings: StoreSettings; logs: ActivityLog[] }>("/admin/settings")
      .then((d) => {
        setSettings(d.settings);
        setLogs(d.logs);
      })
      .catch(() => {});
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch("/admin/settings", { method: "PUT", body: JSON.stringify(settings) });
    } catch {
      // local
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <AdminShell title="Settings & Activity Log" subtitle="Store configuration and price/order audit trail">
      {saved && <div className="mb-4 rounded-xl border border-lime/40 bg-lime/10 px-4 py-2 font-mono text-xs text-lime">Settings updated!</div>}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <form onSubmit={save} className="panel space-y-4 p-6">
          <h2 className="font-display text-xl font-bold">Store Settings</h2>
          <div>
            <label className="mb-1 block text-xs text-muted">Store Name</label>
            <input value={settings.storeName} onChange={(e) => setSettings({ ...settings, storeName: e.target.value })} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">WhatsApp Number (923...)</label>
            <input value={settings.whatsappNumber} onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-muted">Free Delivery Over (PKR)</label>
              <input type="number" value={settings.freeDeliveryThreshold} onChange={(e) => setSettings({ ...settings, freeDeliveryThreshold: Number(e.target.value) })} className="w-full rounded-xl border border-line bg-bg px-3 py-2 font-mono text-sm text-lime" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted">Builder Quote Validity (Days)</label>
              <input type="number" value={settings.quoteValidDays} onChange={(e) => setSettings({ ...settings, quoteValidDays: Number(e.target.value) })} className="w-full rounded-xl border border-line bg-bg px-3 py-2 font-mono text-sm" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">Bank Transfer Account Details</label>
            <input value={settings.bankDetails} onChange={(e) => setSettings({ ...settings, bankDetails: e.target.value })} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-xs" />
          </div>
          <button type="submit" className="btn-lime rounded-full px-8 py-3 text-sm font-semibold">Save Settings</button>
        </form>

        <div className="panel p-6">
          <h2 className="font-display text-xl font-bold">Staff Activity Log</h2>
          <ul className="mt-4 space-y-2.5">
            {logs.map((l) => (
              <li key={l.id} className="rounded-xl border border-line bg-bg/60 p-3 text-xs">
                <div className="flex justify-between font-mono text-[10px] text-lime">
                  <span>{l.actor} · {l.action}</span>
                  <span className="text-muted">{l.createdAt}</span>
                </div>
                <p className="mt-1 font-semibold text-fg">{l.entity}</p>
                <p className="text-muted">{l.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AdminShell>
  );
}
