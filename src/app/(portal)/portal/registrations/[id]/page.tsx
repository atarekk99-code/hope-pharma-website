import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  PORTALS,
  overallProgress,
  statusMeta,
  formatDate,
  TONE_BADGE,
} from "@/lib/registrations";
import { requestStatusMeta } from "@/lib/documents";
import { StatusBadge, ProgressBar } from "@/components/registrations/status";
import { FileList, type FileRow } from "@/components/registrations/file-list";
import { UploadControl } from "@/components/portal/upload-control";

export const metadata = { title: "Registration details" };

export default async function PortalProductDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await requireUser();
  if (!user.companyId) notFound();

  // Ownership is enforced here: a client can only ever load a product that
  // belongs to their own company.
  const product = await prisma.product.findFirst({
    where: { id: params.id, companyId: user.companyId },
    include: {
      documentRequests: {
        orderBy: { createdAt: "desc" },
        include: { documents: { orderBy: { createdAt: "desc" } } },
      },
      registrations: {
        include: {
          events: {
            orderBy: { createdAt: "desc" },
            include: { actor: { select: { name: true } } },
          },
        },
      },
    },
  });

  if (!product) notFound();

  const overall = overallProgress(product.registrations);
  const ordered = PORTALS.map((p) =>
    product.registrations.find((r) => r.portal === p.key)
  ).filter(Boolean) as typeof product.registrations;

  const details: [string, string][] = [
    ["Brand name", product.brandName ?? "—"],
    ["Manufacturer", product.manufacturer ?? "—"],
    ["Dosage form", product.dosageForm ?? "—"],
    ["Strength", product.strength ?? "—"],
    ["Country of origin", product.countryOfOrigin ?? "—"],
    ["Submitted", formatDate(product.createdAt)],
  ];

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/portal/registrations"
          className="text-sm font-semibold text-slatey transition hover:text-brand"
        >
          ← My Registrations
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-ink">
              {product.name}
            </h1>
            <p className="mt-1 text-sm text-slatey">
              {[product.brandName, product.manufacturer]
                .filter(Boolean)
                .join(" · ") || "Registration project"}
            </p>
          </div>
          <div className="w-full max-w-xs">
            <div className="mb-1.5 flex items-center justify-between text-xs text-slatey">
              <span>Overall progress</span>
              <span>{overall.percent}%</span>
            </div>
            <ProgressBar percent={overall.percent} tone={overall.tone} />
            <p className="mt-1 text-right text-xs font-semibold text-ink">
              {overall.label}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-ink">
          Product details
        </h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-bold uppercase tracking-wide text-slatey">
                {label}
              </dt>
              <dd className="mt-1 text-sm text-ink">{value}</dd>
            </div>
          ))}
        </dl>
        {product.notes ? (
          <div className="mt-4 rounded-lg bg-mist p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slatey">
              Your notes
            </p>
            <p className="mt-1 text-sm text-ink">{product.notes}</p>
          </div>
        ) : null}
      </div>

      {product.documentRequests.length > 0 ? (
        <div className="rounded-2xl border border-ink/10 bg-white p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-ink">
            Documents requested
          </h2>
          <div className="mt-4 space-y-4">
            {product.documentRequests.map((req) => {
              const meta = requestStatusMeta(req.status);
              return (
                <div
                  key={req.id}
                  className="rounded-xl border border-ink/10 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-ink">{req.title}</p>
                      {req.instructions ? (
                        <p className="mt-0.5 text-sm text-slatey">
                          {req.instructions}
                        </p>
                      ) : null}
                    </div>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${TONE_BADGE[meta.tone]}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                  {req.dueDate ? (
                    <p className="mt-1 text-xs text-slatey">
                      Due {formatDate(req.dueDate)}
                    </p>
                  ) : null}
                  <div className="mt-3">
                    <FileList files={req.documents as FileRow[]} />
                  </div>
                  <div className="mt-3">
                    <UploadControl
                      productId={product.id}
                      requestId={req.id}
                      label="Upload for this request"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="space-y-4">
        {ordered.map((reg) => {
          const meta = statusMeta(reg.status);
          return (
            <div
              key={reg.id}
              className="rounded-2xl border border-ink/10 bg-white p-6 shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-ink">
                  {PORTALS.find((p) => p.key === reg.portal)?.label ?? reg.portal}
                </h3>
                <StatusBadge status={reg.status} />
              </div>

              <div className="mt-4">
                <ProgressBar percent={meta.progress} tone={meta.tone} />
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slatey">
                    Reference no.
                  </p>
                  <p className="mt-1 text-sm text-ink">
                    {reg.referenceNo ?? "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slatey">
                    Submitted
                  </p>
                  <p className="mt-1 text-sm text-ink">
                    {formatDate(reg.submittedAt)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slatey">
                    Expected
                  </p>
                  <p className="mt-1 text-sm text-ink">
                    {formatDate(reg.expectedDate)}
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t border-ink/5 pt-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slatey">
                  Activity
                </p>
                <ol className="space-y-3">
                  {reg.events.map((ev) => (
                    <li key={ev.id} className="flex gap-3">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" />
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {statusMeta(ev.status).label}
                        </p>
                        {ev.note ? (
                          <p className="text-sm text-slatey">{ev.note}</p>
                        ) : null}
                        <p className="mt-0.5 text-xs text-slatey">
                          {ev.actor?.name ?? "HOPE Pharma team"} ·{" "}
                          {formatDate(ev.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
