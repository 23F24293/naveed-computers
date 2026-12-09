"use client";

import { useState } from "react";
import { initialSeed } from "@naveed/shared";
import PageShell from "@/components/PageShell";

export default function PoliciesPage() {
  const [tab, setTab] = useState<"privacy" | "terms">("privacy");

  return (
    <PageShell>
      <div className="mx-auto max-w-4xl px-5">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">Store Policies</p>
        <h1 className="mt-2 font-display text-4xl font-bold">Privacy & Terms</h1>

        <div className="mt-6 inline-flex rounded-full border border-line bg-surface p-1">
          <button
            onClick={() => setTab("privacy")}
            className={`rounded-full px-5 py-2 font-mono text-xs font-semibold ${tab === "privacy" ? "bg-lime text-black" : "text-muted"}`}
          >
            Privacy Policy
          </button>
          <button
            onClick={() => setTab("terms")}
            className={`rounded-full px-5 py-2 font-mono text-xs font-semibold ${tab === "terms" ? "bg-lime text-black" : "text-muted"}`}
          >
            Terms & Conditions
          </button>
        </div>

        <div className="glow-card mt-6 space-y-4 p-8 text-sm leading-relaxed text-muted">
          {tab === "privacy" ? (
            <>
              <h2 className="font-display text-2xl font-bold text-fg">Privacy Policy</h2>
              <p>{initialSeed.policies.privacyText}</p>
              <p>Order records, serial numbers, and invoices are maintained internally solely for warranty verification and courier tracking.</p>
            </>
          ) : (
            <>
              <h2 className="font-display text-2xl font-bold text-fg">Terms & Conditions</h2>
              <p>{initialSeed.policies.termsText}</p>
              <p>Orders exceeding Rs 500,000 require partial bank transfer confirmation before custom PC assembly begins.</p>
            </>
          )}
        </div>
      </div>
    </PageShell>
  );
}
