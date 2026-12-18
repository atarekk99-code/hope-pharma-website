import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { categoryLabel, formatDateTime } from "@/lib/tickets";
import { TicketStatusBadge, PriorityBadge } from "@/components/tickets/status";

export const metadata = { title: "Tickets" };

export default async function PortalTicketsPage() {
  const user = await requireUser();

  const tickets = user.companyId
    ? await prisma.ticket.findMany({
        where: { companyId: user.companyId },
        orderBy: { updatedAt: "desc" },
        include: {
          assignedTo: { select: { name: true } },
          _count: { select: { messages: true } },
        },
      })
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">
            Tickets
          </h1>
          <p className="mt-1 text-sm text-slatey">
            Raise a request or complaint and follow our team&apos;s reply here.
          </p>
        </div>
        <Link
          href="/portal/tickets/new"
          className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
        >
          + New ticket
        </Link>
      </div>

      {tickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-10 text-center">
          <p className="mx-auto max-w-md text-sm text-slatey">
            You have no tickets yet. Open one and our team will get back to you.
          </p>
          <Link
            href="/portal/tickets/new"
            className="mt-5 inline-flex rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
          >
            Open a ticket
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <Link
              key={t.id}
              href={`/portal/tickets/${t.id}`}
              className="block rounded-2xl border border-ink/10 bg-white p-5 shadow-card transition hover:border-brand/40"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-base font-bold text-ink">
                    {t.subject}
                  </h2>
                  <p className="mt-0.5 text-xs text-slatey">
                    {categoryLabel(t.category)} · {t._count.messages}{" "}
                    {t._count.messages === 1 ? "message" : "messages"} · Updated{" "}
                    {formatDateTime(t.updatedAt)}
                  </p>
                  {t.assignedTo ? (
                    <p className="mt-0.5 text-xs text-slatey">
                      Handled by {t.assignedTo.name}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 gap-2">
                  <PriorityBadge priority={t.priority} />
                  <TicketStatusBadge status={t.status} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
