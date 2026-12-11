"use client";

import { useEffect, useState } from "react";
import type { Review } from "@naveed/shared";
import AdminShell from "@/components/AdminShell";
import { adminFetch, initialSeed } from "@/lib/adminApi";
import { useToast } from "@/components/ui";

export default function ReviewsPage() {
  const toast = useToast();
  const [reviews, setReviews] = useState<Review[]>(initialSeed.reviews);

  useEffect(() => {
    adminFetch<{ items: Review[] }>("/admin/reviews").then((d) => setReviews(d.items)).catch(() => {});
  }, []);

  const moderate = async (id: string, status: Review["status"]) => {
    const before = reviews;
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    try {
      await adminFetch(`/admin/reviews/${id}`, { method: "PUT", body: JSON.stringify({ status }) });
      toast(status === "APPROVED" ? "Review approved and shown in the store." : `Review marked ${status.toLowerCase()}.`);
    } catch (err) {
      setReviews(before);
      toast(`Couldn't update the review: ${err instanceof Error ? err.message : "API unavailable"}`, "error");
    }
  };

  return (
    <AdminShell title="Reviews Moderation" subtitle="Approve customer reviews before publishing to storefront">
      <div className="space-y-4">
        {reviews.map((r) => (
          <div key={r.id} className="panel flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-lime">{"★".repeat(r.rating)}</span>
                <span className="font-semibold">{r.author}</span>
                <span className="font-mono text-xs text-muted">· {r.city} · on {r.targetName}</span>
              </div>
              <p className="mt-2 text-sm text-muted">{r.comment}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-3 py-1 font-mono text-xs ${r.status === "APPROVED" ? "bg-lime/15 text-lime" : r.status === "REJECTED" ? "bg-red-500/15 text-red-400" : "bg-amber-500/15 text-amber-300"}`}>
                {r.status}
              </span>
              <button onClick={() => moderate(r.id, "APPROVED")} className="btn-lime rounded-full px-4 py-1.5 text-xs font-semibold">Approve</button>
              <button onClick={() => moderate(r.id, "REJECTED")} className="rounded-full border border-line px-4 py-1.5 text-xs text-muted hover:text-red-400">Reject</button>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
