import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { categoryLabel, formatDateTime } from "@/lib/tickets";
import { TicketStatusBadge, PriorityBadge } from "@/components/tickets/status";
import { TicketThread, type ThreadMessage } from "@/components/tickets/thread";
import { ReplyForm } from "@/components/tickets/reply-form";

export const metadata = { title: "Ticket" };

export default async function PortalTicketPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await requireUser();
  if (!user.companyId) notFound();

  const ticket = await prisma.ticket.findFirst({
    where: { id: params.id, companyId: user.companyId },
    include: {
      assignedTo: { select: { name: true } },
      messages: {
        orderBy: { createdAt: "asc" },
        include: { author: { select: { name: true } } },
      },
    },
  });
  if (!ticket) notFound();

  const messages: ThreadMessage[] = ticket.messages.map((m) => ({
    id: m.id,
    body: m.body,
    isStaff: m.isStaff,
    createdAt: m.createdAt,
    authorName: m.author?.name ?? null,
  }));

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/portal/tickets"
          className="text-sm font-semibold text-slatey transition hover:text-brand"
        >
          ← Tickets
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-ink">
              {ticket.subject}
            </h1>
            <p className="mt-1 text-sm text-slatey">
              {categoryLabel(ticket.category)} · Opened{" "}
              {formatDateTime(ticket.createdAt)}
              {ticket.assignedTo
                ? ` · Handled by ${ticket.assignedTo.name}`
                : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <PriorityBadge priority={ticket.priority} />
            <TicketStatusBadge status={ticket.status} />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-mist p-6">
        <TicketThread messages={messages} />
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-ink">
          Add a reply
        </h2>
        <ReplyForm endpoint={`/api/portal/tickets/${ticket.id}/messages`} />
      </div>
    </div>
  );
}
