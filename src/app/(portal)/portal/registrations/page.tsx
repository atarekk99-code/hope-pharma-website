import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  PORTALS,
  overallProgress,
  formatDate,
} from "@/lib/registrations";
import { StatusBadge, ProgressBar } from "@/components/registrations/status";

export const metadata = { title: "My Registrations" };

export default async function PortalRegistrationsPage() {
  const user = await requireUser();

  const products = user.companyId
    ? await prisma.product.findMany({
        where: { companyId: user.companyId, isArchived: false },
        orderBy: { createdAt: "desc" },
        include: { registrations: true },
      })
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">
            My Registrations
          </h1>
          <p className="mt-1 text-sm text-slatey">
            Live status of each product — no need to call for updates.
          </p>
        </div>
        <Link
          href="/portal/registrations/new"
          className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
        >
          + New registration request
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-10 text-center">
          <p className="font-display text-lg font-bold text-ink">
            No registrations yet
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-slatey">
            Submit your first product and our team will begin the process with
            MOHAP, EDE and the Dubai health authorities.
          </p>
          <Link
            href="/portal/registrations/new"
            className="mt-5 inline-flex rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
          >
            Start a request
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {products.map((p) => {
            const overall = overallProgress(p.registrations);
            const byPortal = new Map(
              p.registrations.map((r) => [r.portal, r])
            );
            return (
              <Link
                key={p.id}
                href={`/portal/registrations/${p.id}`}
                className="block rounded-2xl border border-ink/10 bg-white p-5 shadow-card transition hover:border-brand/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-ink">
                      {p.name}
                    </h2>
                    <p className="mt-0.5 text-sm text-slatey">
                      {[p.brandName, p.manufacturer, p.dosageForm, p.strength]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-ink">
                      {overall.label}
                    </p>
                    <p className="text-xs text-slatey">
                      Added {formatDate(p.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs text-slatey">
                    <span>Overall progress</span>
                    <span>{overall.percent}%</span>
                  </div>
                  <ProgressBar percent={overall.percent} tone={overall.tone} />
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {PORTALS.filter((portal) => byPortal.has(portal.key)).map(
                    (portal) => {
                      const reg = byPortal.get(portal.key)!;
                      return (
                        <span
                          key={portal.key}
                          className="inline-flex items-center gap-2 rounded-lg bg-mist px-3 py-1.5 text-xs"
                        >
                          <span className="font-semibold text-ink">
                            {portal.short}
                          </span>
                          <StatusBadge status={reg.status} />
                        </span>
                      );
                    }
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
