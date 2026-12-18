import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/permissions";
import { categoryLabel, formatDateTime } from "@/lib/tickets";
import { TicketStatusBadge, PriorityBadge } from "@/components/tickets/status";
import { TicketThread, type ThreadMessage } from "@/components/tickets/thread";
import { ReplyForm } from "@/components/tickets/reply-form";
import { TicketControls } from "@/components/admin/ticket-controls";

export const metadata = { title: "Ticket" };

export default async function AdminTicketDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const me = await requirePermission("tickets.view");
  const canManage = hasPermission(me, "tickets.manage");

  const ticket = await prisma.ticket.findUnique({
    where: { id: params.id },
    include: {
      company: { select: { name: true } },
      createdBy: { select: { name: true, email: true } },
      assignedTo: { select: { name: true } },
      messages: {
        orderBy: { createdAt: "asc" },
        include: { author: { select: { name: true } } },
      },
    },
  });
  if (!ticket) notFound();

  const staff = canManage
    ? await prisma.user.findMany({
        where: { role: { not: "CLIENT" }, isActive: true },
        orderBy: { name: "asc" },
        select: { id: true, name: true },
      })
    : [];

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
          href="/admin/tickets"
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
              {ticket.company.name} · {categoryLabel(ticket.category)} · Opened{" "}
              {formatDateTime(ticket.createdAt)}
              {ticket.createdBy ? ` by ${ticket.createdBy.name}` : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <PriorityBadge priority={ticket.priority} />
            <TicketStatusBadge status={ticket.status} />
          </div>
        </div>
      </div>

      {canManage ? (
        <TicketControls
          ticket={{
            id: ticket.id,
            status: ticket.status,
            priority: ticket.priority,
            assignedToId: ticket.assignedToId,
          }}
          staff={staff}
        />
      ) : null}

      <div className="rounded-2xl border border-ink/10 bg-mist p-6">
        <TicketThread messages={messages} />
      </div>

      {canManage ? (
        <div className="rounded-2xl border border-ink/10 bg-white p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-ink">
            Reply to the client
          </h2>
          <ReplyForm
            endpoint={`/api/admin/tickets/${ticket.id}/messages`}
            placeholder="Type your response to the client…"
            cta="Send to client"
          />
        </div>
      ) : null}
    </div>
  );
}
