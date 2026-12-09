import { CheckCircle2, ShieldCheck } from "lucide-react";
import { initialSeed } from "@naveed/shared";
import PageShell from "@/components/PageShell";
import { GlowCard } from "@/components/ui";

const matrix = [
  { part: "Processors (Boxed)", period: "1 – 3 Years", note: "Official distributor / local warranty" },
  { part: "Graphics Cards (New)", period: "1 – 2 Years", note: "Covers fans, PCB & display outputs" },
  { part: "Motherboards & RAM", period: "2 Years – Lifetime", note: "RAM carries lifetime limited brand warranty" },
  { part: "Power Supplies (80+ Gold)", period: "3 – 5 Years", note: "Official distributor warranty" },
  { part: "PC Cases & Fans", period: "7 Days – 1 Year", note: "7-day check warranty on glass & fans" },
  { part: "Custom Build Workmanship", period: "12 Months", note: "Free diagnostics & re-pasting support" },
];

export default function WarrantyPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-5">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">Peace of Mind</p>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-[42px]">Warranty & Returns</h1>
        <p className="mt-3 max-w-2xl text-muted">{initialSeed.policies.warrantySummary}</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matrix.map((m) => (
            <GlowCard key={m.part} className="p-5">
              <div className="flex items-center justify-between">
                <ShieldCheck size={18} className="text-lime" aria-hidden="true" />
                <span className="font-mono text-xs font-bold text-lime">{m.period}</span>
              </div>
              <h2 className="mt-3 font-display text-lg font-bold">{m.part}</h2>
              <p className="mt-1 text-xs text-muted">{m.note}</p>
            </GlowCard>
          ))}
        </div>

        <div className="mt-10 rounded-3xl border border-line bg-surface p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold">How RMA / Warranty Claims Work</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-lime" /> Keep your Naveed Computers invoice and original part packaging with serial sticker.</li>
            <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-lime" /> Message our WhatsApp support with a short video of the issue for instant troubleshooting.</li>
            <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-lime" /> Physical damage, burn marks, or tampered warranty seals void distributor coverage.</li>
          </ul>
        </div>
      </div>
    </PageShell>
  );
}
