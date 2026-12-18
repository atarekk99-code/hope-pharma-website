"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";

export function DocumentRequestForm({ productId }: { productId: string }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/document-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          title,
          instructions,
          dueDate: dueDate || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to request document.");
      } else {
        setTitle("");
        setInstructions("");
        setDueDate("");
        setSaved(true);
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-ink/10 bg-mist p-5">
      <p className="mb-4 text-xs font-bold uppercase tracking-wide text-brand">
        Request a document from the client
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="text-sm font-semibold text-ink">
            Document title
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Certificate of Free Sale"
            className={inputClass}
            required
          />
        </div>
        <div className="sm:col-span-2">
          <label className="text-sm font-semibold text-ink">
            Instructions{" "}
            <span className="font-normal text-slatey">(optional)</span>
          </label>
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            rows={2}
            placeholder="e.g. Attested original, issued within the last 6 months."
            className={inputClass}
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-ink">
            Due by <span className="font-normal text-slatey">(optional)</span>
          </label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      {error ? (
        <p className="mt-3 rounded-lg bg-brand-soft px-3.5 py-2.5 text-sm font-medium text-brand-dark">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-700">
          Request sent to the client.
        </p>
      ) : null}

      <button
        type="submit"
        disabled={saving}
        className="mt-4 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:opacity-60"
      >
        {saving ? "Sending…" : "Request document"}
      </button>
    </form>
  );
}
