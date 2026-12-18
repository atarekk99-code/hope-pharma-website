"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PORTALS } from "@/lib/registrations";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink/30 focus:border-brand focus:ring-2 focus:ring-brand/20";

export function NewProductForm({
  companies,
}: {
  companies: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? "");
  const [form, setForm] = useState({
    name: "",
    brandName: "",
    manufacturer: "",
    dosageForm: "",
    strength: "",
    countryOfOrigin: "",
    notes: "",
  });
  const [portals, setPortals] = useState<string[]>(["MOHAP"]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update(key: keyof typeof form) {
    return (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  function togglePortal(key: string) {
    setPortals((list) =>
      list.includes(key) ? list.filter((k) => k !== key) : [...list, key]
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, companyId, portals }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to create the registration.");
        setLoading(false);
        return;
      }
      router.push(`/admin/registrations/${data.productId}`);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  if (companies.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-10 text-center">
        <p className="font-display text-lg font-bold text-ink">
          No clients yet
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm text-slatey">
          A registration must belong to a client company. Once a client
          registers on the website they will appear here.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="rounded-2xl border border-ink/10 bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-ink">
          Registration details
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-sm font-semibold text-ink">
              Client company <span className="text-brand">*</span>
            </label>
            <select
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              className={inputClass}
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm font-semibold text-ink">
              Product name <span className="text-brand">*</span>
            </label>
            <input
              required
              value={form.name}
              onChange={update("name")}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-ink">Brand name</label>
            <input
              value={form.brandName}
              onChange={update("brandName")}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-ink">
              Manufacturer
            </label>
            <input
              value={form.manufacturer}
              onChange={update("manufacturer")}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-ink">
              Dosage form
            </label>
            <input
              value={form.dosageForm}
              onChange={update("dosageForm")}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-ink">Strength</label>
            <input
              value={form.strength}
              onChange={update("strength")}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-ink">
              Country of origin
            </label>
            <input
              value={form.countryOfOrigin}
              onChange={update("countryOfOrigin")}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm font-semibold text-ink">Notes</label>
            <textarea
              value={form.notes}
              onChange={update("notes")}
              rows={3}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-ink">
          Include authorities
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {PORTALS.map((p) => (
            <label
              key={p.key}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                portals.includes(p.key)
                  ? "border-brand bg-brand-soft/50"
                  : "border-ink/15 hover:border-brand/40"
              }`}
            >
              <input
                type="checkbox"
                checked={portals.includes(p.key)}
                onChange={() => togglePortal(p.key)}
                className="h-4 w-4 accent-brand"
              />
              <span className="text-sm font-semibold text-ink">{p.label}</span>
            </label>
          ))}
        </div>
      </div>

      {error ? (
        <p className="rounded-lg bg-brand-soft px-3.5 py-2.5 text-sm font-medium text-brand-dark">
          {error}
        </p>
      ) : null}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:opacity-60"
        >
          {loading ? "Creating…" : "Create registration"}
        </button>
        <Link
          href="/admin/registrations"
          className="rounded-lg border border-ink/15 px-6 py-3 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
