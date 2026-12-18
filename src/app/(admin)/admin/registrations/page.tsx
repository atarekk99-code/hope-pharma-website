import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PORTALS, overallProgress, formatDate } from "@/lib/registrations";
import { StatusBadge, ProgressBar } from "@/components/registrations/status";

export const metadata = { title: "Registrations" };

export default async function AdminRegistrationsPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  await requirePermission("registrations.view");
  const q = (searchParams.q ?? "").trim();

  const products = await prisma.product.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { company: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {},
    orderBy: { createdAt: "desc" },
    include: { company: true, registrations: true },
  });

  const needsAttention = (statuses: string[]) =>
    statuses.some((s) => s === "QUERIES_OPEN" || s === "DOCS_PENDING");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">
            Registrations
          </h1>
          <p className="mt-1 text-sm text-slatey">
            Every client registration project. Open one to update its status.
          </p>
        </div>
        <Link
          href="/admin/registrations/new"
          className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
        >
          + New for a client
        </Link>
      </div>

      <form className="flex gap-3" action="/admin/registrations">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by product or company…"
          className="w-full max-w-sm rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
        <button
          type="submit"
          className="rounded-lg border border-ink/15 px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
        >
          Search
        </button>
      </form>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-10 text-center text-sm text-slatey">
          {q ? "No registrations match your search." : "No registrations yet."}
        </div>
      ) : (
        <div className="space-y-4">
          {products.map((p) => {
            const overall = overallProgress(p.registrations);
            const byPortal = new Map(p.registrations.map((r) => [r.portal, r]));
            const attention = needsAttention(p.registrations.map((r) => r.status));
            return (
              <Link
                key={p.id}
                href={`/admin/registrations/${p.id}`}
                className="block rounded-2xl border border-ink/10 bg-white p-5 shadow-card transition hover:border-brand/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-lg font-bold text-ink">
                        {p.name}
                      </h2>
                      {attention ? (
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide text-amber-700">
                          Needs attention
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-sm text-slatey">
                      {p.company.name} · Added {formatDate(p.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-ink">
                      {overall.label}
                    </p>
                    <p className="text-xs text-slatey">{overall.percent}%</p>
                  </div>
                </div>

                <div className="mt-4">
                  <ProgressBar percent={overall.percent} tone={overall.tone} />
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {PORTALS.filter((portal) => byPortal.has(portal.key)).map(
                    (portal) => (
                      <span
                        key={portal.key}
                        className="inline-flex items-center gap-2 rounded-lg bg-mist px-3 py-1.5 text-xs"
                      >
                        <span className="font-semibold text-ink">
                          {portal.short}
                        </span>
                        <StatusBadge status={byPortal.get(portal.key)!.status} />
                      </span>
                    )
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
