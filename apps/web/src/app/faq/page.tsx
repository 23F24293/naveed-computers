"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { initialSeed } from "@naveed/shared";
import PageShell from "@/components/PageShell";

const extraFaqs = [
  { q: "Can I pick up my PC directly from the Peshawar or Nowshera shop?", a: "Yes! Order online and select Peshawar or Nowshera pickup, or message us on WhatsApp so your rig is ready before you arrive." },
  { q: "Is the GPU packed separately during nationwide shipping?", a: "For heavy triple-fan GPUs shipped outside Peshawar/Nowshera, we either reinforce with an internal foam/GPU bracket or pack the GPU in its original box with a plug-in guide video." },
  { q: "How long is a custom PC Builder quote valid?", a: "Custom PC Builder quotes remain locked for 3 days subject to live market FX and stock availability." },
];

export default function FaqPage() {
  const all = [...initialSeed.homepage.faqs, ...extraFaqs];
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<number | null>(0);
  const filtered = all.filter(
    (f) => f.q.toLowerCase().includes(query.toLowerCase()) || f.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <PageShell>
      <div className="mx-auto max-w-4xl px-5">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">Help Center</p>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-[42px]">Frequently Asked Questions</h1>

        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
          <Search size={18} className="text-lime" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search COD, warranty, shipping, testing..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <ul className="mt-8 divide-y divide-line rounded-3xl border border-line bg-surface">
          {filtered.map((f, i) => {
            const isOpen = open === i;
            return (
              <li key={f.q}>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex min-h-16 w-full items-center justify-between gap-4 px-6 py-4 text-left font-medium hover:text-lime"
                >
                  {f.q}
                  <Plus size={18} className={`shrink-0 text-lime transition-transform ${isOpen ? "rotate-45" : ""}`} />
                </button>
                {isOpen && <p className="px-6 pb-5 text-sm text-muted">{f.a}</p>}
              </li>
            );
          })}
        </ul>
      </div>
    </PageShell>
  );
}
