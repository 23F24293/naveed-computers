"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import type { PrebuiltBuild } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, formatPKR, initialSeed } from "@/lib/adminApi";

export default function AdminBuildsPage() {
  const [builds, setBuilds] = useState<PrebuiltBuild[]>(initialSeed.builds);

  useEffect(() => {
    adminFetch<{ items: PrebuiltBuild[] }>("/admin/builds")
      .then((d) => setBuilds(d.items))
      .catch(() => {});
  }, []);

  return (
    <AdminShell
      title="Prebuilt Gaming PCs"
      subtitle="Manage ready-to-play rigs and FPS benchmarks"
      actions={
        <Link href="/builds/new" className="btn-lime inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold">
          <Plus size={14} /> Create Build
        </Link>
      }
    >
      <div className="grid gap-5 md:grid-cols-2">
        {builds.map((b) => (
          <div key={b.id} className="panel p-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase text-lime">{b.tier}</span>
              <span className="font-mono text-lg font-bold text-lime">{formatPKR(b.price)}</span>
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold italic">{b.name}</h2>
            <p className="mt-1 text-sm text-muted">{b.tagline}</p>
            <div className="mt-4 grid grid-cols-2 gap-1.5 font-mono text-xs text-muted">
              <span>CPU: {b.cpu}</span>
              <span>GPU: {b.gpu}</span>
              <span>RAM: {b.ram}</span>
              <span>PSU: {b.psu}</span>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
              <span className="font-mono text-xs text-muted">Valorant 1080p: {b.fps[0]?.fps1080p ?? 240} FPS</span>
              <Link href={`/builds/${b.id}`} className="rounded-full border border-line px-4 py-1.5 font-mono text-xs hover:border-lime hover:text-lime">
                Edit Build →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
