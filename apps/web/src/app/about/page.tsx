import Link from "next/link";
import { Award, Cpu, MapPin, ShieldCheck, Wrench } from "lucide-react";
import { initialSeed } from "@naveed/shared";
import PageShell from "@/components/PageShell";
import { GlowCard } from "@/components/ui";
import { Stats } from "@/components/sections";

export default function AboutPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-5">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">Trusted Since 2007</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-[42px]">
            Built by hardware enthusiasts in Khyber Pakhtunkhwa.
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">{initialSeed.policies.aboutStory}</p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { icon: Wrench, title: "Clean Cable Management", desc: "Every wire routed behind the motherboard tray with zero airflow obstruction." },
            { icon: Cpu, title: "24h Thermal Stress Lab", desc: "Cinebench + FurMark + real game FPS benchmarks recorded and sent to you on WhatsApp." },
            { icon: ShieldCheck, title: "100% Original Parts", desc: "Official local distributor warranties with serial numbers logged on your invoice." },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <GlowCard key={item.title} className="p-6">
                <Icon size={24} className="text-lime" aria-hidden="true" />
                <h2 className="mt-4 font-display text-xl font-bold">{item.title}</h2>
                <p className="mt-2 text-sm text-muted">{item.desc}</p>
              </GlowCard>
            );
          })}
        </div>

        <Stats />

        <section className="mt-8">
          <h2 className="mb-5 flex items-center gap-2 font-display text-2xl font-bold">
            <Award size={20} className="text-lime" aria-hidden="true" /> Our Store Locations
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            {initialSeed.policies.branches.map((b) => (
              <div key={b.name} className="glow-card p-6">
                <p className="font-mono text-xs uppercase text-lime">{b.city}</p>
                <h3 className="mt-1 font-display text-2xl font-bold">{b.name}</h3>
                <p className="mt-3 flex items-start gap-2 text-sm text-muted">
                  <MapPin size={16} className="mt-0.5 shrink-0 text-lime" aria-hidden="true" /> {b.address}
                </p>
                <p className="mt-2 font-mono text-xs text-muted">{b.hours} · {b.phone}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-12 text-center">
          <Link href="/builder" className="btn-lime inline-block rounded-full px-8 py-4 font-semibold">
            Start Your Custom Build →
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
