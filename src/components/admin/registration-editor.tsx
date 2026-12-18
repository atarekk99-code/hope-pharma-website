"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { STATUSES, portalLabel } from "@/lib/registrations";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";

function toDateInput(value: string | null): string {
  if (!value) return "";
  return value.slice(0, 10);
}

export function RegistrationEditor({
  registration,
}: {
  registration: {
    id: string;
    portal: string;
    status: string;
    referenceNo: string | null;
    submittedAt: string | null;
    expectedDate: string | null;
  };
}) {
  const router = useRouter();
  const [status, setStatus] = useState(registration.status);
  const [referenceNo, setReferenceNo] = useState(registration.referenceNo ?? "");
  const [submittedAt, setSubmittedAt] = useState(
    toDateInput(registration.submittedAt)
  );
  const [expectedDate, setExpectedDate] = useState(
    toDateInput(registration.expectedDate)
  );
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch(`/api/admin/registrations/${registration.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          referenceNo,
          submittedAt: submittedAt || null,
          expectedDate: expectedDate || null,
          note,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to save.");
      } else {
        setNote("");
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
    <form
      onSubmit={save}
      className="mt-5 rounded-xl border border-ink/10 bg-mist p-5"
    >
      <p className="mb-4 text-xs font-bold uppercase tracking-wide text-brand">
        Update {portalLabel(registration.portal)}
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-ink">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={inputClass}
          >
            {STATUSES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm font-semibold text-ink">
            Reference no.
          </label>
          <input
            value={referenceNo}
            onChange={(e) => setReferenceNo(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-ink">Submitted on</label>
          <input
            type="date"
            value={submittedAt}
            onChange={(e) => setSubmittedAt(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-ink">Expected by</label>
          <input
            type="date"
            value={expectedDate}
            onChange={(e) => setExpectedDate(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="mt-4">
        <label className="text-sm font-semibold text-ink">
          Add a note to the client timeline{" "}
          <span className="font-normal text-slatey">(optional)</span>
        </label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="e.g. Documents received; submitted to MOHAP today."
          className={inputClass}
        />
      </div>

      {error ? (
        <p className="mt-3 rounded-lg bg-brand-soft px-3.5 py-2.5 text-sm font-medium text-brand-dark">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-700">
          Saved.
        </p>
      ) : null}

      <button
        type="submit"
        disabled={saving}
        className="mt-4 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save update"}
      </button>
    </form>
  );
}
