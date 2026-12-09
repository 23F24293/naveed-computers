"use client";

import { useState } from "react";
import { Zap, Thermometer, Gauge } from "lucide-react";
import ChipCircuit, { type ChipKind } from "./ChipCircuit";
import { Reveal, SectionHeading } from "./ui";

const chips: { id: ChipKind; title: string; text: string }[] = [
  { id: "CPU", title: "Processors", text: "Latest Intel Core Ultra and AMD Ryzen — matched to the right board and cooler so you never bottleneck." },
  { id: "GPU", title: "Graphics Cards", text: "RTX 50-series and Radeon RX 9000 cards from ASUS, MSI, Gigabyte and Zotac, all original with warranty." },
  { id: "RAM", title: "Memory", text: "DDR5 kits tuned with EXPO / XMP profiles enabled, so you get the speed you paid for." },
];

const points = [
  { icon: Zap, label: "Stress-tested 24h", sub: "before dispatch" },
  { icon: Thermometer, label: "Thermals checked", sub: "under full load" },
  { icon: Gauge, label: "FPS benchmarked", sub: "video sent to you" },
];

export default function ChipSection() {
  const [active, setActive] = useState(0);
  const chip = chips[active];
  return (
    <section className="relative overflow-hidden py-24" aria-labelledby="chip-heading">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-2">
        <Reveal className="order-2 flex justify-center lg:order-1">
          <ChipCircuit key={chip.id} kind={chip.id} />
        </Reveal>

        <div className="order-1 lg:order-2">
          <SectionHeading
            className=""
            kicker="Power, flowing"
            title={
              <span id="chip-heading">
                Only original silicon <br className="hidden sm:block" />goes into your build.
              </span>
            }
          />

          <div className="mt-8 inline-flex rounded-full border border-line bg-surface p-1" role="tablist" aria-label="Component type">
            {chips.map((c, i) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={`min-h-11 rounded-full px-6 font-mono text-sm font-semibold transition-all duration-200 ${
                  i === active ? "bg-lime text-white shadow-[0_0_24px_rgb(124_92_255/0.45)]" : "text-muted hover:text-fg"
                }`}
              >
                {c.id}
              </button>
            ))}
          </div>

          <div className="mt-6 min-h-24" role="tabpanel">
            <h3 className="font-display text-2xl font-semibold">{chip.title}</h3>
            <p className="mt-2 max-w-lg text-muted">{chip.text}</p>
          </div>

          <ul className="mt-8 grid gap-4 sm:grid-cols-3">
            {points.map(({ icon: Icon, label, sub }) => (
              <li key={label} className="rounded-2xl border border-line bg-surface p-4">
                <Icon size={20} className="text-lime" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold">{label}</p>
                <p className="text-xs text-muted">{sub}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
