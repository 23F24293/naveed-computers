"use client";

import { useState } from "react";
import { Clock, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { initialSeed } from "@naveed/shared";
import PageShell from "@/components/PageShell";
import { useStore } from "@/context/StoreContext";
import { whatsappLink } from "@/lib/format";

export default function ContactPage() {
  const { showToast } = useStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Inquiry received — our team will reply on WhatsApp shortly!");
    setName("");
    setPhone("");
    setMessage("");
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-5">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">Talk to a Builder</p>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-[42px]">Contact & Store Branches</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Visit us in Peshawar or Nowshera, or message directly on WhatsApp for custom quotes and part availability.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          <div className="space-y-5">
            {initialSeed.policies.branches.map((b) => (
              <div key={b.name} className="glow-card p-6">
                <span className="rounded-full bg-lime/15 px-3 py-1 font-mono text-xs text-lime">{b.city}</span>
                <h2 className="mt-3 font-display text-2xl font-bold">{b.name}</h2>
                <ul className="mt-4 space-y-2.5 text-sm text-muted">
                  <li className="flex items-start gap-2.5">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-lime" aria-hidden="true" /> {b.address}
                  </li>
                  <li className="flex items-center gap-2.5 font-mono">
                    <Phone size={16} className="shrink-0 text-lime" aria-hidden="true" /> {b.phone}
                  </li>
                  <li className="flex items-center gap-2.5 font-mono text-xs">
                    <Clock size={16} className="shrink-0 text-lime" aria-hidden="true" /> {b.hours}
                  </li>
                </ul>
              </div>
            ))}

            <a
              href={whatsappLink("Assalam o Alaikum Naveed Computers, I want to inquire about a gaming PC.")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-lime flex min-h-12 items-center justify-center gap-2 rounded-full font-semibold"
            >
              <MessageCircle size={18} aria-hidden="true" /> Chat Directly on WhatsApp (+92 321 9091399)
            </a>
          </div>

          <form onSubmit={handleSubmit} className="glow-card space-y-4 p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold">Send a Message / Custom Quote Request</h2>
            <div>
              <label className="mb-1.5 block text-xs text-muted">Your Name *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Bilal Khan"
                className="w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm outline-none focus:border-lime"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-muted">Phone / WhatsApp *</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03XX-XXXXXXX"
                className="w-full rounded-xl border border-line bg-bg px-4 py-3 font-mono text-sm outline-none focus:border-lime"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-muted">What are you looking to build or buy? *</label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g. Budget Rs 2.5 Lac for 1440p Warzone + editing..."
                className="w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm outline-none focus:border-lime"
              />
            </div>
            <button type="submit" className="btn-lime inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full font-semibold">
              <Send size={16} aria-hidden="true" /> Send Inquiry
            </button>
          </form>
        </div>
      </div>
    </PageShell>
  );
}
