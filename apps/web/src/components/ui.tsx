"use client";

import { useEffect, useRef, useState, type ReactNode, type PointerEvent } from "react";
import { animate, useInView } from "motion/react";

/** Section title on a solid dark band (dark in both themes). `action` sits on the right. */
export function SectionHeading({
  kicker,
  title,
  children,
  action,
  className = "mb-10",
}: {
  kicker: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`section-band ${className}`}>
      <div className="relative z-10 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="band-kicker mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em]">
            <span className="band-dot" aria-hidden="true" />
            {kicker}
          </p>
          <h2 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-[40px]">{title}</h2>
          {children && <p className="band-sub mt-3 text-base sm:text-lg">{children}</p>}
        </div>
        {action && <div className="flex flex-wrap items-center gap-4">{action}</div>}
      </div>
    </div>
  );
}

/** Card with the travelling border light + cursor spotlight + 3D tilt. */
export function GlowCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 8}deg)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={`glow-card transition-transform duration-200 ease-out ${className}`}>
      {children}
    </div>
  );
}

/** Number that counts up when scrolled into view (or to a new value). */
export function CountUp({ to, duration = 1.6, suffix = "", className = "" }: { to: number; duration?: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [val, setVal] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(from.current, to, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        from.current = v;
        setVal(Math.round(v));
      },
    });
    return () => c.stop();
  }, [inView, to, duration]);
  return (
    <span ref={ref} className={className}>
      {val.toLocaleString("en-PK")}
      {suffix}
    </span>
  );
}

/** Fade-up on scroll into view. */
export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "none" : "translateY(24px)",
        transition: `opacity 600ms cubic-bezier(.22,1,.36,1) ${delay}s, transform 600ms cubic-bezier(.22,1,.36,1) ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}
