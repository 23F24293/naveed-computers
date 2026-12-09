import { Truck, ShieldCheck, Banknote } from "lucide-react";
import { initialSeed } from "@naveed/shared";
import PageShell from "@/components/PageShell";
import { formatPKR } from "@/lib/format";
import { GlowCard } from "@/components/ui";

export default function ShippingPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-5">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">Nationwide Dispatch</p>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-[42px]">Shipping & Delivery Across Pakistan</h1>
        <p className="mt-3 max-w-2xl text-muted">{initialSeed.policies.shippingSummary}</p>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            { icon: Truck, title: "Insured Couriers", text: "Dispatched via TCS, Leopards, M&P, or same-day rider in Peshawar & Nowshera." },
            { icon: Banknote, title: "COD up to Rs 5 Lac", text: "Pay Cash on Delivery nationwide. Free delivery on orders above Rs 250,000." },
            { icon: ShieldCheck, title: "24h Pre-Ship Testing", text: "Full builds are tested for 24h and filmed before foam-protected packing." },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <GlowCard key={c.title} className="p-6">
                <Icon size={22} className="text-lime" aria-hidden="true" />
                <h2 className="mt-3 font-display text-xl font-bold">{c.title}</h2>
                <p className="mt-1.5 text-sm text-muted">{c.text}</p>
              </GlowCard>
            );
          })}
        </div>

        <div className="mt-10 overflow-x-auto rounded-3xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line font-mono text-xs uppercase text-lime">
              <tr>
                <th className="p-4">City / Zone</th>
                <th className="p-4">Estimated Arrival</th>
                <th className="p-4">Standard Fee</th>
                <th className="p-4">COD Limit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {initialSeed.cities.map((c) => (
                <tr key={c.id}>
                  <td className="p-4 font-semibold">{c.city}</td>
                  <td className="p-4 font-mono text-xs text-muted">{c.eta}</td>
                  <td className="p-4 font-mono text-lime">{c.fee === 0 ? "FREE" : formatPKR(c.fee)}</td>
                  <td className="p-4 font-mono text-xs">{formatPKR(c.codLimit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PageShell>
  );
}
