"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { PrebuiltBuild } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, initialSeed } from "@/lib/adminApi";

export default function EditBuildPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [build, setBuild] = useState<PrebuiltBuild | null>(
    () => initialSeed.builds.find((b) => b.id === id || b.slug === id) ?? null
  );

  useEffect(() => {
    adminFetch<{ items: PrebuiltBuild[] }>("/admin/builds")
      .then((d) => {
        const found = d.items.find((b) => b.id === id || b.slug === id);
        if (found) setBuild(found);
      })
      .catch(() => {});
  }, [id]);

  if (!build) return <AdminShell title="Edit Build"><div className="panel p-6">Build not found</div></AdminShell>;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch(`/admin/builds/${build.id}`, { method: "PUT", body: JSON.stringify(build) });
    } catch {
      // local
    }
    router.push("/builds");
  };

  return (
    <AdminShell title={`Edit · ${build.name}`} subtitle={build.tier}>
      <form onSubmit={save} className="panel max-w-3xl space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-muted">Build Name</label>
            <input value={build.name} onChange={(e) => setBuild({ ...build, name: e.target.value })} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">Price (PKR)</label>
            <input type="number" value={build.price} onChange={(e) => setBuild({ ...build, price: Number(e.target.value) })} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-sm font-bold text-lime" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["cpu", "gpu", "ram", "storage", "motherboard", "psu", "pcCase", "cooler"] as const).map((k) => (
            <div key={k}>
              <label className="mb-1 block font-mono text-xs uppercase text-muted">{k}</label>
              <input value={build[k]} onChange={(e) => setBuild({ ...build, [k]: e.target.value })} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm" />
            </div>
          ))}
        </div>
        <button type="submit" className="btn-lime rounded-full px-8 py-3 text-sm font-semibold">Save Build Changes</button>
      </form>
    </AdminShell>
  );
}
