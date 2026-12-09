"use client";

import { useEffect, useState } from "react";
import type { PolicyConfig } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, initialSeed } from "@/lib/adminApi";

export default function PagesEditorPage() {
  const [policies, setPolicies] = useState<PolicyConfig>(initialSeed.policies);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    adminFetch<{ policies: PolicyConfig }>("/admin/policies").then((d) => setPolicies(d.policies)).catch(() => {});
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch("/admin/policies", { method: "PUT", body: JSON.stringify(policies) });
    } catch {
      // local
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <AdminShell title="Pages & Policies Editor" subtitle="Edit About, Shipping, Warranty, Privacy & Terms copy">
      {saved && <div className="mb-4 rounded-xl border border-lime/40 bg-lime/10 px-4 py-2 font-mono text-xs text-lime">Policies updated!</div>}
      <form onSubmit={save} className="panel max-w-4xl space-y-5 p-6">
        {(
          [
            { key: "aboutStory", label: "About Us Story" },
            { key: "shippingSummary", label: "Shipping & Packing Summary" },
            { key: "warrantySummary", label: "Warranty & Returns Summary" },
            { key: "privacyText", label: "Privacy Policy" },
            { key: "termsText", label: "Terms & Conditions" },
          ] as const
        ).map((item) => (
          <div key={item.key}>
            <label className="mb-1 block text-xs text-lime font-mono uppercase">{item.label}</label>
            <textarea
              rows={2}
              value={policies[item.key]}
              onChange={(e) => setPolicies({ ...policies, [item.key]: e.target.value })}
              className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm"
            />
          </div>
        ))}
        <button type="submit" className="btn-lime rounded-full px-8 py-3 text-sm font-semibold">Save Pages</button>
      </form>
    </AdminShell>
  );
}
