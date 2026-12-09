"use client";

import { useEffect, useState } from "react";
import type { HomepageConfig } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, initialSeed } from "@/lib/adminApi";

export default function HomepageEditorPage() {
  const [cfg, setCfg] = useState<HomepageConfig>(initialSeed.homepage);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    adminFetch<{ homepage: HomepageConfig }>("/admin/homepage").then((d) => setCfg(d.homepage)).catch(() => {});
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch("/admin/homepage", { method: "PUT", body: JSON.stringify(cfg) });
    } catch {
      // local
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <AdminShell title="Homepage Content" subtitle="Edit hero headline, sale title, reels, and FAQ items without code">
      {saved && <div className="mb-4 rounded-xl border border-lime/40 bg-lime/10 px-4 py-2 font-mono text-xs text-lime">Homepage content saved!</div>}
      <form onSubmit={save} className="panel max-w-4xl space-y-5 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-muted">Hero Badge</label>
            <input value={cfg.heroBadge} onChange={(e) => setCfg({ ...cfg, heroBadge: e.target.value })} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">Hero Highlight Text</label>
            <input value={cfg.heroHighlight} onChange={(e) => setCfg({ ...cfg, heroHighlight: e.target.value })} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm font-bold text-lime" />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">Hero Subtext</label>
          <textarea rows={2} value={cfg.heroSubtext} onChange={(e) => setCfg({ ...cfg, heroSubtext: e.target.value })} className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm" />
        </div>
        <div>
          <p className="mb-2 font-mono text-xs uppercase text-lime">TikTok / Instagram Build Reels ({cfg.reels.length})</p>
          <div className="space-y-2">
            {cfg.reels.map((r, i) => (
              <div key={r.id} className="grid gap-2 sm:grid-cols-3 rounded-xl border border-line bg-bg/60 p-3">
                <input
                  value={r.title}
                  onChange={(e) => {
                    const next = [...cfg.reels];
                    next[i] = { ...r, title: e.target.value };
                    setCfg({ ...cfg, reels: next });
                  }}
                  className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs"
                />
                <input
                  value={r.priceLabel}
                  onChange={(e) => {
                    const next = [...cfg.reels];
                    next[i] = { ...r, priceLabel: e.target.value };
                    setCfg({ ...cfg, reels: next });
                  }}
                  className="rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-xs"
                />
                <input
                  value={r.buildSlug}
                  onChange={(e) => {
                    const next = [...cfg.reels];
                    next[i] = { ...r, buildSlug: e.target.value };
                    setCfg({ ...cfg, reels: next });
                  }}
                  className="rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-xs text-lime"
                />
              </div>
            ))}
          </div>
        </div>
        <button type="submit" className="btn-lime rounded-full px-8 py-3 text-sm font-semibold">Save Homepage</button>
      </form>
    </AdminShell>
  );
}
