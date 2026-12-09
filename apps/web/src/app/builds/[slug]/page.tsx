"use client";

import { use, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Cpu, MessageCircle, ShieldCheck, ShoppingCart, Sliders } from "lucide-react";
import { initialSeed } from "@naveed/shared";
import PageShell from "@/components/PageShell";
import { useStore } from "@/context/StoreContext";
import { discountPercent, formatLac, formatPKR, whatsappLink } from "@/lib/format";
import { HardwareArt } from "@/components/HardwareArt";

export default function BuildDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { builds, addToCart } = useStore();
  const build = builds.find((b) => b.slug === slug) ?? initialSeed.builds.find((b) => b.slug === slug);
  const [resMode, setResMode] = useState<"1080p" | "1440p" | "4k">("1080p");

  if (!build) notFound();

  const off = discountPercent(build.price, build.compareAt);
  const specRows = [
    { label: "Processor (CPU)", val: build.cpu },
    { label: "Graphics Card (GPU)", val: build.gpu },
    { label: "Motherboard", val: build.motherboard },
    { label: "Memory (RAM)", val: build.ram },
    { label: "Storage (NVMe SSD)", val: build.storage },
    { label: "Power Supply (PSU)", val: build.psu },
    { label: "PC Case", val: build.pcCase },
    { label: "CPU Cooling", val: build.cooler },
  ];

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-5">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 font-mono text-xs text-muted">
          <Link href="/" className="hover:text-lime">Home</Link>
          <span>/</span>
          <Link href="/builds" className="hover:text-lime">Prebuilt PCs</Link>
          <span>/</span>
          <span className="text-fg">{build.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr]">
          {/* Animated schematic preview */}
          <div className="glow-card relative flex flex-col justify-between overflow-hidden p-8">
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-lime/40 bg-lime/10 px-3 py-1 font-mono text-xs text-lime">
                {build.tier}
              </span>
              {off && (
                <span className="rounded-full bg-lime px-3 py-1 font-mono text-xs font-bold text-black">
                  −{off}% OFF
                </span>
              )}
            </div>
            <div className="relative my-8 grid place-items-center">
              <div className="absolute h-56 w-56 rounded-full bg-lime/20 blur-3xl animate-breathe" aria-hidden="true" />
              <HardwareArt kind="build" className="relative h-64 w-80 max-w-full" />
            </div>
            <div className="grid grid-cols-3 gap-2 rounded-2xl border border-line bg-bg/80 p-3 font-mono text-xs">
              <div>
                <span className="block text-[10px] text-muted">STRESS TEST</span>
                <span className="text-lime">24h FurMark</span>
              </div>
              <div>
                <span className="block text-[10px] text-muted">CABLES</span>
                <span className="text-fg">Sleeved & Tuned</span>
              </div>
              <div>
                <span className="block text-[10px] text-muted">PACKING</span>
                <span className="text-fg">GPU Bracket + Foam</span>
              </div>
            </div>
          </div>

          {/* Summary & buy */}
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">Prebuilt System</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold italic sm:text-[42px]">{build.name}</h1>
            <p className="mt-3 text-lg text-muted">{build.tagline}</p>

            <div className="mt-6 rounded-3xl border border-line bg-surface p-6">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-mono text-4xl font-bold text-lime">{formatPKR(build.price)}</span>
                <span className="font-mono text-sm text-muted">({formatLac(build.price)})</span>
                {build.compareAt && (
                  <span className="font-mono text-base text-muted line-through">{formatPKR(build.compareAt)}</span>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5 text-lime">
                  <CheckCircle2 size={15} aria-hidden="true" /> Ready in 24–48h
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={15} className="text-lime" aria-hidden="true" /> {build.warranty}
                </span>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() =>
                    addToCart({
                      itemType: "build",
                      slug: build.slug,
                      title: `${build.name} Gaming PC`,
                      subtitle: `${build.cpu} · ${build.gpu}`,
                      price: build.price,
                    })
                  }
                  className="btn-lime flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 font-semibold"
                >
                  <ShoppingCart size={18} aria-hidden="true" /> Order Build Now
                </button>
                <Link
                  href="/builder"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-5 text-sm font-semibold hover:border-lime hover:text-lime"
                >
                  <Sliders size={16} aria-hidden="true" /> Customize
                </Link>
              </div>

              <a
                href={whatsappLink(`Hi Naveed Computers, I want to order/customize the ${build.name} build (${formatPKR(build.price)}).`)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-line text-sm font-semibold hover:border-lime hover:text-lime"
              >
                <MessageCircle size={16} className="text-lime" aria-hidden="true" /> Ask on WhatsApp / Request Video
              </a>
            </div>

            {/* FPS Visualizer */}
            <div className="mt-6 rounded-3xl border border-line bg-surface p-6">
              <div className="flex items-center justify-between gap-4">
                <p className="font-display text-lg font-bold">Expected Game FPS</p>
                <div className="inline-flex rounded-full border border-line bg-bg p-1">
                  {(["1080p", "1440p", "4k"] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => setResMode(r)}
                      className={`rounded-full px-3 py-1 font-mono text-xs transition ${
                        resMode === r ? "bg-lime font-bold text-black" : "text-muted hover:text-fg"
                      }`}
                    >
                      {r.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 space-y-3">
                {build.fps.map((f) => {
                  const val = resMode === "1080p" ? f.fps1080p : resMode === "1440p" ? f.fps1440p : f.fps4k;
                  return (
                    <div key={f.game}>
                      <div className="flex justify-between font-mono text-xs">
                        <span>{f.game}</span>
                        <span className="font-bold text-lime">{val} FPS</span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line">
                        <div className="h-full rounded-full bg-lime shadow-[0_0_10px_#7c5cff] transition-all duration-500" style={{ width: `${Math.min(100, (val / 600) * 100)}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Full component breakdown */}
        <section className="mt-14">
          <h2 className="mb-6 flex items-center gap-2 font-display text-2xl font-bold">
            <Cpu size={22} className="text-lime" aria-hidden="true" /> Complete Component List
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {specRows.map((row) => (
              <div key={row.label} className="rounded-2xl border border-line bg-surface p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted">{row.label}</p>
                <p className="mt-1.5 font-medium text-fg">{row.val}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageShell>
  );
}
