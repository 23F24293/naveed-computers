"use client";

/* eslint-disable @next/next/no-img-element -- thumbnails are served by the storefront */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, Package, X, XCircle } from "lucide-react";
import type { Product } from "@naveed/shared";

/* ---------------- Stock rules (one place) ---------------- */

/** A product with this many units or fewer counts as "running low". */
export const LOW_STOCK_THRESHOLD = 5;

export type StockLevel = "out" | "low" | "ok";

export function stockLevel(p: Pick<Product, "stock">): StockLevel {
  if (p.stock <= 0) return "out";
  if (p.stock <= LOW_STOCK_THRESHOLD) return "low";
  return "ok";
}

/** Status to save after a stock change: restocking brings an out-of-stock item back; drafts stay hidden. */
export function statusForStock(p: Pick<Product, "status">, nextStock: number): Product["status"] {
  if (p.status === "DRAFT") return "DRAFT";
  return nextStock > 0 ? "PUBLISHED" : "OUT_OF_STOCK";
}

/** Tell the shell (badge + reminder banner) that stock numbers changed. */
export function notifyStockChanged() {
  window.dispatchEvent(new Event("naveed:stock-changed"));
}

export const STORE_URL = process.env.NEXT_PUBLIC_STORE_URL || "http://localhost:3000";

/* ---------------- Small display pieces ---------------- */

export function StockBadge({ stock }: { stock: number }) {
  const level = stockLevel({ stock });
  const styles = {
    out: "border-danger/40 bg-danger/10 text-danger",
    low: "border-warn/40 bg-warn/10 text-warn",
    ok: "border-ok/40 bg-ok/10 text-ok",
  }[level];
  const label = level === "out" ? "Out of stock" : level === "low" ? `Low · ${stock} left` : `${stock} in stock`;
  return <span className={`inline-flex items-center whitespace-nowrap border px-2 py-0.5 font-mono text-[11px] font-semibold ${styles}`}>{label}</span>;
}

export function StatusBadge({ status }: { status: Product["status"] }) {
  const map = {
    PUBLISHED: { label: "Live", cls: "text-ok", dot: "bg-ok" },
    OUT_OF_STOCK: { label: "Live · sold out", cls: "text-warn", dot: "bg-warn" },
    DRAFT: { label: "Hidden", cls: "text-muted", dot: "bg-muted" },
  }[status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium ${map.cls}`}>
      <span className={`round h-1.5 w-1.5 ${map.dot}`} aria-hidden="true" />
      {map.label}
    </span>
  );
}

export function ProductThumb({ product, size = 44 }: { product: Pick<Product, "name" | "images">; size?: number }) {
  const src = product.images?.[0];
  return (
    <span
      className="grid shrink-0 place-items-center overflow-hidden border border-line bg-white"
      style={{ width: size, height: size }}
    >
      {src ? (
        <img src={`${STORE_URL}${src}`} alt="" loading="lazy" className="h-full w-full object-contain p-0.5" />
      ) : (
        <Package size={Math.round(size * 0.45)} className="text-neutral-400" aria-hidden="true" />
      )}
    </span>
  );
}

export function EmptyState({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="px-6 py-14 text-center">
      {icon && <div className="mx-auto mb-3 grid h-12 w-12 place-items-center border border-line text-muted">{icon}</div>}
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1 text-sm text-muted">{children}</div>}
    </div>
  );
}

/* ---------------- Toasts ---------------- */

type ToastKind = "success" | "error" | "info";
interface Toast { id: number; kind: ToastKind; text: string }

const ToastContext = createContext<(text: string, kind?: ToastKind) => void>(() => {});

/** Show a short message at the bottom of the screen: toast("Saved") / toast("Failed", "error"). */
export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const push = useCallback((text: string, kind: ToastKind = "success") => {
    const id = nextId.current++;
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "error" ? 6000 : 3200);
  }, []);

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-[min(92vw,380px)] flex-col gap-2" aria-live="polite">
        {toasts.map((t) => {
          const Icon = t.kind === "success" ? CheckCircle2 : t.kind === "error" ? XCircle : Info;
          const color = t.kind === "success" ? "text-ok" : t.kind === "error" ? "text-danger" : "text-lime";
          return (
            <div key={t.id} role={t.kind === "error" ? "alert" : "status"} className="pointer-events-auto flex items-start gap-3 border border-line bg-surface px-4 py-3 text-sm shadow-lg">
              <Icon size={18} className={`mt-0.5 shrink-0 ${color}`} aria-hidden="true" />
              <p className="flex-1">{t.text}</p>
              <button onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))} aria-label="Dismiss" className="text-muted hover:text-fg">
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

/* ---------------- Confirm dialog ---------------- */

/** Simple "Are you sure?" dialog for destructive actions. */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  danger = true,
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[55] grid place-items-center px-4" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="fixed inset-0 bg-black/60" onClick={() => !busy && onCancel()} />
      <div className="relative w-full max-w-md border border-line bg-surface p-6 shadow-2xl">
        <div className="flex gap-3">
          <span className={`grid h-10 w-10 shrink-0 place-items-center ${danger ? "bg-danger/10 text-danger" : "bg-lime/10 text-lime"}`}>
            <AlertTriangle size={20} aria-hidden="true" />
          </span>
          <div>
            <h2 id="confirm-title" className="text-lg font-bold">{title}</h2>
            <div className="mt-1 text-sm text-muted">{message}</div>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button ref={cancelRef} onClick={onCancel} disabled={busy} className="btn-ghost px-4 py-2 text-sm">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={busy}
            className={`px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 ${danger ? "bg-red-600 hover:bg-red-500" : "btn-lime"}`}
          >
            {busy ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
