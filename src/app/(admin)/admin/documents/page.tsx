import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requestStatusMeta, formatBytes } from "@/lib/documents";
import { TONE_BADGE, formatDate } from "@/lib/registrations";
import { FileList, type FileRow } from "@/components/registrations/file-list";
import { DocumentReview } from "@/components/admin/document-review";

export const metadata = { title: "Documents" };

export default async function AdminDocumentsPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  await requirePermission("documents.view");
  const q = (searchParams.q ?? "").trim();

  const requests = await prisma.documentRequest.findMany({
    where: q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { product: { name: { contains: q, mode: "insensitive" } } },
            { product: { company: { name: { contains: q, mode: "insensitive" } } } },
          ],
        }
      : {},
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        select: { id: true, name: true, company: { select: { name: true } } },
      },
      documents: {
        orderBy: { createdAt: "desc" },
        include: { uploadedBy: { select: { name: true } } },
      },
    },
  });

  const pending = await prisma.document.findMany({
    where: {
      reviewStatus: "PENDING",
      ...(q
        ? {
            OR: [
              { fileName: { contains: q, mode: "insensitive" } },
              { product: { name: { contains: q, mode: "insensitive" } } },
              { product: { company: { name: { contains: q, mode: "insensitive" } } } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        select: { id: true, name: true, company: { select: { name: true } } },
      },
      uploadedBy: { select: { name: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">
          Documents
        </h1>
        <p className="mt-1 text-sm text-slatey">
          Review client uploads and track the documents you have requested.
        </p>
      </div>

      <form className="flex gap-3" action="/admin/documents">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by file, product or company…"
          className="w-full max-w-sm rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
        <button
          type="submit"
          className="rounded-lg border border-ink/15 px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
        >
          Search
        </button>
      </form>

      <section className="rounded-2xl border border-ink/10 bg-white p-6 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-ink">
            Awaiting review
          </h2>
          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
            {pending.length}
          </span>
        </div>

        {pending.length === 0 ? (
          <p className="mt-4 rounded-lg bg-mist px-4 py-3 text-sm text-slatey">
            Nothing waiting — all client uploads have been reviewed.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-ink/5">
            {pending.map((doc) => (
              <li key={doc.id} className="py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <a
                      href={`/api/files/${doc.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold text-brand transition hover:text-brand-dark"
                    >
                      {doc.fileName}
                    </a>
                    <p className="text-xs text-slatey">
                      {formatBytes(doc.size)} · {formatDate(doc.createdAt)}
                      {doc.uploadedBy?.name
                        ? ` · ${doc.uploadedBy.name}`
                        : ""}
                    </p>
                    <p className="mt-0.5 text-xs text-slatey">
                      {doc.product.name} · {doc.product.company.name}
                    </p>
                  </div>
                </div>
                <DocumentReview
                  documentId={doc.id}
                  reviewStatus={doc.reviewStatus}
                  reviewNote={doc.reviewNote}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-ink">
          Document requests
        </h2>

        {requests.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-10 text-center text-sm text-slatey">
            {q
              ? "No document requests match your search."
              : "No documents requested yet. Open a registration to request one."}
          </div>
        ) : (
          requests.map((req) => {
            const meta = requestStatusMeta(req.status);
            return (
              <div
                key={req.id}
                className="rounded-2xl border border-ink/10 bg-white p-6 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-ink">
                      {req.title}
                    </h3>
                    <p className="mt-0.5 text-sm text-slatey">
                      {req.product.name} · {req.product.company.name}
                    </p>
                  </div>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${TONE_BADGE[meta.tone]}`}
                  >
                    {meta.label}
                  </span>
                </div>

                {req.instructions ? (
                  <p className="mt-2 text-sm text-slatey">{req.instructions}</p>
                ) : null}
                <p className="mt-1 text-xs text-slatey">
                  Requested {formatDate(req.createdAt)}
                  {req.dueDate ? ` · Due ${formatDate(req.dueDate)}` : ""}
                </p>

                <div className="mt-3">
                  <FileList files={req.documents as FileRow[]} />
                </div>

                <Link
                  href={`/admin/registrations/${req.product.id}`}
                  className="mt-3 inline-block text-sm font-semibold text-brand hover:text-brand-dark"
                >
                  Open registration →
                </Link>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
