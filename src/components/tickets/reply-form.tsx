"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ReplyForm({
  endpoint,
  placeholder = "Type your reply…",
  cta = "Send reply",
}: {
  endpoint: string;
  placeholder?: string;
  cta?: string;
}) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to send your message.");
      } else {
        setBody("");
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-5">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={3}
        placeholder={placeholder}
        className="w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink/30 focus:border-brand focus:ring-2 focus:ring-brand/20"
        required
      />
      {error ? (
        <p className="mt-2 text-sm font-medium text-brand-dark">{error}</p>
      ) : null}
      <button
        type="submit"
        disabled={saving || body.trim().length === 0}
        className="mt-3 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:opacity-60"
      >
        {saving ? "Sending…" : cta}
      </button>
    </form>
  );
}
