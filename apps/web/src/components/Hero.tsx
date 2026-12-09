"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, MessageCircle, ShieldCheck, Truck, BadgeCheck, Banknote } from "lucide-react";
import HeroScene from "./HeroScene";
import { whatsappLink } from "@/lib/format";

const trust = [
  { icon: Banknote, label: "Cash on Delivery" },
  { icon: BadgeCheck, label: "100% Original" },
  { icon: ShieldCheck, label: "Warranty" },
  { icon: Truck, label: "All Pakistan" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.15 + i * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } }),
};

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden pt-28 pb-16 lg:pt-32">
      {/* ambient glows */}
      <div className="ambient-lime-blur pointer-events-none absolute -right-40 top-10 -z-10 h-[520px] w-[520px] rounded-full bg-lime/10 animate-breathe" aria-hidden="true" />

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={1}
            className="font-display text-[38px] font-extrabold uppercase leading-[0.98] tracking-tight sm:text-7xl lg:text-6xl xl:text-[74px]"
          >
            Built to{" "}
            <span className="hero-accent-glow text-gradient relative [filter:drop-shadow(0_0_28px_rgb(124_92_255/0.5))]">Dominate.</span>
          </motion.h1>

          <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3} className="mt-9 flex flex-wrap gap-3">
            <Link href="/builder" className="btn-lime inline-flex items-center gap-2 rounded-full px-8 py-4 font-semibold">
              Build My PC <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <a
              href={whatsappLink("Hi Naveed Computers, I need help choosing a gaming PC.")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost inline-flex items-center gap-2 rounded-full px-8 py-4"
            >
              <MessageCircle size={18} aria-hidden="true" /> WhatsApp Us
            </a>
          </motion.div>

          <motion.ul variants={fadeUp} initial="hidden" animate="show" custom={4} className="mt-10 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
            {trust.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-sm text-muted">
                <Icon size={18} className="shrink-0 text-lime" aria-hidden="true" />
                {label}
              </li>
            ))}
          </motion.ul>
        </div>

        <div className="relative lg:-mr-8">
          <HeroScene />
        </div>
      </div>
    </section>
  );
}
