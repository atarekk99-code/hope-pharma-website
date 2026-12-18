import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requestStatusMeta } from "@/lib/documents";
import { TONE_BADGE, formatDate } from "@/lib/registrations";
import { UploadControl } from "@/components/portal/upload-control";
import { FileList, type FileRow } from "@/components/registrations/file-list";

export const metadata = { title: "Documents" };

export default async function PortalDocumentsPage() {
  const user = await requireUser();

  const products = user.companyId
    ? await prisma.product.findMany({
        where: { companyId: user.companyId, isArchived: false },
        orderBy: { createdAt: "desc" },
        include: {
          documentRequests: {
            orderBy: { createdAt: "desc" },
            include: { documents: { orderBy: { createdAt: "desc" } } },
          },
          documents: { orderBy: { createdAt: "desc" } },
        },
      })
    : [];

  const anyRequests = products.some((p) => p.documentRequests.length > 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">
          Documents
        </h1>
        <p className="mt-1 text-sm text-slatey">
          Upload files our team requests so we can start and progress your
          registration.
        </p>
      </div>

      {products.length === 0 ? (
        <EmptyCard
          text="You have no registration projects yet. Submit one and our team will request the documents we need."
          href="/portal/registrations/new"
          cta="Start a request"
        />
      ) : !anyRequests ? (
        <EmptyCard text="No documents have been requested yet. When our team needs a file, it will appear here." />
      ) : null}

      <div className="space-y-4">
        {products.map((product) => {
          const extra = product.documents.filter((d) => !d.requestId);
          return (
            <div
              key={product.id}
              className="rounded-2xl border border-ink/10 bg-white p-6 shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-ink">
                  {product.name}
                </h2>
                <Link
                  href={`/portal/registrations/${product.id}`}
                  className="text-sm font-semibold text-brand hover:text-brand-dark"
                >
                  View registration →
                </Link>
              </div>

              {product.documentRequests.length === 0 ? (
                <p className="mt-3 text-sm text-slatey">
                  No specific documents requested for this product.
                </p>
              ) : (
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
                            <p className="font-semibold text-ink">
                              {req.title}
                            </p>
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
              )}

              <div className="mt-5 border-t border-ink/5 pt-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slatey">
                  Additional documents
                </p>
                <FileList files={extra as FileRow[]} />
                <div className="mt-3">
                  <UploadControl
                    productId={product.id}
                    label="Upload another file"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EmptyCard({
  text,
  href,
  cta,
}: {
  text: string;
  href?: string;
  cta?: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-10 text-center">
      <p className="mx-auto max-w-md text-sm text-slatey">{text}</p>
      {href && cta ? (
        <Link
          href={href}
          className="mt-5 inline-flex rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
        >
          {cta}
        </Link>
      ) : null}
    </div>
  );
}
