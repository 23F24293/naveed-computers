"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AdminShell from "@/components/AdminShell";
import { adminFetch } from "@/lib/adminApi";

export default function NewBuildPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    tier: "High 1080p",
    tagline: "",
    price: 250000,
    cpu: "Intel Core i5-14400F",
    gpu: "MSI RTX 5060 8GB",
    ram: "32GB DDR5 6000MHz",
    storage: "1TB NVMe Gen4",
    motherboard: "Gigabyte B760M AORUS Elite",
    psu: "Corsair CX650 80+ Bronze",
    pcCase: "Lian Li Lancool 207 Mesh",
    cooler: "Dual-Tower ARGB Cooler",
    valFps: 340,
    gtaFps: 145,
    wzFps: 120,
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch("/admin/builds", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          fps: [
            { game: "Valorant", fps1080p: form.valFps, fps1440p: Math.round(form.valFps * 0.8), fps4k: Math.round(form.valFps * 0.5) },
            { game: "GTA V", fps1080p: form.gtaFps, fps1440p: Math.round(form.gtaFps * 0.78), fps4k: Math.round(form.gtaFps * 0.5) },
            { game: "Warzone", fps1080p: form.wzFps, fps1440p: Math.round(form.wzFps * 0.75), fps4k: Math.round(form.wzFps * 0.45) },
          ],
        }),
      });
    } catch {
      // offline fallback
    }
    router.push("/builds");
  };

  return (
    <AdminShell title="Create Prebuilt PC" subtitle="Compose a prebuilt rig with FPS benchmarks">
      <form onSubmit={handleSave} className="panel max-w-4xl space-y-5 p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-muted">Build Name *</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. PHANTOM" className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">Tier</label>
            <input value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value })} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">Selling Price (PKR)</label>
            <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-sm font-bold text-lime" />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">Tagline</label>
          <input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} placeholder="Built for 1440p Ultra gaming..." className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["cpu", "gpu", "motherboard", "ram", "storage", "psu", "pcCase", "cooler"] as const).map((field) => (
            <div key={field}>
              <label className="mb-1 block font-mono text-xs uppercase text-muted">{field}</label>
              <input value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm" />
            </div>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-3 rounded-2xl border border-line bg-bg/60 p-4">
          <div>
            <label className="mb-1 block font-mono text-xs text-lime">Valorant 1080p FPS</label>
            <input type="number" value={form.valFps} onChange={(e) => setForm({ ...form, valFps: Number(e.target.value) })} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-mono text-sm" />
          </div>
          <div>
            <label className="mb-1 block font-mono text-xs text-lime">GTA V 1080p FPS</label>
            <input type="number" value={form.gtaFps} onChange={(e) => setForm({ ...form, gtaFps: Number(e.target.value) })} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-mono text-sm" />
          </div>
          <div>
            <label className="mb-1 block font-mono text-xs text-lime">Warzone 1080p FPS</label>
            <input type="number" value={form.wzFps} onChange={(e) => setForm({ ...form, wzFps: Number(e.target.value) })} className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-mono text-sm" />
          </div>
        </div>
        <button type="submit" className="btn-lime rounded-full px-8 py-3 text-sm font-semibold">Publish Prebuilt Rig</button>
      </form>
    </AdminShell>
  );
}
