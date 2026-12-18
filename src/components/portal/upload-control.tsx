"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

export function UploadControl({
  productId,
  requestId,
  label = "Upload file",
}: {
  productId: string;
  requestId?: string;
  label?: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError(null);

    const fd = new FormData();
    fd.append("file", file);
    fd.append("productId", productId);
    if (requestId) fd.append("requestId", requestId);

    try {
      const res = await fetch("/api/portal/documents", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Upload failed.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <label
        className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-ink/15 bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand ${
          busy ? "pointer-events-none opacity-60" : ""
        }`}
      >
        {busy ? "Uploading…" : label}
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          onChange={onChange}
          disabled={busy}
        />
      </label>
      {error ? (
        <p className="mt-2 text-xs font-medium text-brand-dark">{error}</p>
      ) : null}
    </div>
  );
}
