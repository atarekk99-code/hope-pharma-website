"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DocumentReview({
  documentId,
  reviewStatus,
  reviewNote,
}: {
  documentId: string;
  reviewStatus: string;
  reviewNote: string | null;
}) {
  const router = useRouter();
  const [note, setNote] = useState(reviewNote ?? "");
  const [busy, setBusy] = useState<null | "APPROVED" | "REJECTED">(null);
  const [error, setError] = useState<string | null>(null);

  async function review(next: "APPROVED" | "REJECTED") {
    setBusy(next);
    setError(null);
    try {
      const res = await fetch(`/api/admin/documents/${documentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewStatus: next, reviewNote: note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to save.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  const decided = reviewStatus !== "PENDING";

  return (
    <div className="mt-3 flex flex-col gap-2 sm:max-w-xs">
      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Review note (optional)"
        className="w-full rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
      />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => review("APPROVED")}
          disabled={busy !== null}
          className="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
        >
          {busy === "APPROVED" ? "Saving…" : decided ? "Update" : "Approve"}
        </button>
        <button
          type="button"
          onClick={() => review("REJECTED")}
          disabled={busy !== null}
          className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
        >
          {busy === "REJECTED" ? "Saving…" : "Reject"}
        </button>
      </div>
      {error ? (
        <p className="text-xs font-medium text-brand-dark">{error}</p>
      ) : null}
    </div>
  );
}
