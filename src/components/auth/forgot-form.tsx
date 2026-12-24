"use client";

import Link from "next/link";
import { useState } from "react";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink/30 focus:border-brand focus:ring-2 focus:ring-brand/20";

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [emailOff, setEmailOff] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }
      setEmailOff(data.emailConfigured === false);
      setSent(true);
      setLoading(false);
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-ink/5 bg-white p-8 shadow-card">
        <h1 className="font-display text-2xl font-bold text-ink">
          Check your inbox
        </h1>
        <p className="mt-2 text-sm text-slatey">
          If an account exists for <strong className="text-ink">{email}</strong>,
          we&apos;ve sent a link to reset your password. It expires in one hour.
        </p>
        {emailOff ? (
          <p className="mt-4 rounded-lg bg-amber-50 px-3.5 py-2.5 text-sm font-medium text-amber-700">
            Note: email delivery is not switched on for this site yet, so no
            message could be sent. Please contact your administrator.
          </p>
        ) : null}
        <Link
          href="/portal/login"
          className="mt-6 inline-flex text-sm font-semibold text-brand hover:text-brand-dark"
        >
          ← Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-ink/5 bg-white p-8 shadow-card">
      <h1 className="font-display text-2xl font-bold text-ink">
        Reset your password
      </h1>
      <p className="mt-2 text-sm text-slatey">
        Enter the email you use for your account and we&apos;ll send you a secure
        link to choose a new password.
      </p>

      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <div>
          <label className="text-sm font-semibold text-ink" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className={inputClass}
          />
        </div>

        {error ? (
          <p className="rounded-lg bg-brand-soft px-3.5 py-2.5 text-sm font-medium text-brand-dark">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Sending…" : "Send reset link"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slatey">
        Remembered it?{" "}
        <Link
          href="/portal/login"
          className="font-semibold text-brand hover:text-brand-dark"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
