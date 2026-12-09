/** Section divider drawn like a PCB trace: low line → 45° jog → high line with a light pulse → pad. */
export default function TraceRule({ flip = false }: { flip?: boolean }) {
  return (
    <div className={`mx-auto flex max-w-7xl items-center px-5 ${flip ? "flex-row-reverse" : ""}`} aria-hidden="true">
      <span className="h-px flex-1 translate-y-[7px] bg-gradient-to-r from-transparent to-lime/30" />
      <svg viewBox="0 0 24 16" className={`h-4 w-6 shrink-0 ${flip ? "-scale-x-100" : ""}`} preserveAspectRatio="none">
        <path d="M0 15.25H4L16 0.75H24" fill="none" stroke="var(--accent-ink)" strokeOpacity="0.3" strokeWidth="1" />
      </svg>
      <span className="circuit-line -translate-y-[7px] flex-[3] !bg-lime/30" />
      <span className="h-2.5 w-2.5 -translate-y-[7px] rounded-full border border-lime/70 bg-bg shadow-[0_0_10px_#7c5cff]" />
    </div>
  );
}
