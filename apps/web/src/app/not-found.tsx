import Link from "next/link";
import PageShell from "@/components/PageShell";

export default function NotFound() {
  return (
    <PageShell>
      <div className="mx-auto max-w-2xl px-5 py-12 text-center">
        <div className="glow-card relative overflow-hidden p-10">
          <svg viewBox="0 0 360 180" className="mx-auto w-72" fill="none" aria-hidden="true">
            <rect x="20" y="14" width="320" height="130" rx="12" fill="var(--scene-screen-top)" stroke="var(--scene-stroke)" strokeWidth="2" />
            <path d="M150 144 V166 M115 168 H245" stroke="var(--scene-stroke)" strokeWidth="2" strokeLinecap="round" />
            <text x="180" y="74" textAnchor="middle" fontFamily="var(--font-display)" fontSize="34" fontWeight="700" fill="#7c5cff">
              404
            </text>
            <text x="180" y="104" textAnchor="middle" fontFamily="var(--font-geist-mono)" fontSize="13" letterSpacing="4" fill="#9ca3af">
              NO SIGNAL DETECTED
            </text>
            <line x1="30" y1="54" x2="330" y2="54" stroke="#7c5cff" strokeOpacity="0.25" className="scan" />
          </svg>
          <h1 className="mt-6 font-display text-3xl font-bold">DisplayPort Disconnected</h1>
          <p className="mt-2 text-muted">The page you&apos;re looking for isn&apos;t plugged into this motherboard.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/" className="btn-lime rounded-full px-6 py-3 text-sm font-semibold">
              Back to Home
            </Link>
            <Link href="/shop" className="rounded-full border border-line px-6 py-3 text-sm font-semibold hover:border-lime hover:text-lime">
              Open Shop
            </Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
