import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { categoryLabel, formatDateTime, TICKET_STATUSES } from "@/lib/tickets";
import { TicketStatusBadge, PriorityBadge } from "@/components/tickets/status";

export const metadata = { title: "Tickets" };

export default async function AdminTicketsPage({
  searchParams,
}: {
  searchParams: { q?: string; status?: string };
}) {
  await requirePermission("tickets.view");

  const q = (searchParams.q ?? "").trim();
  const statusRaw = (searchParams.status ?? "").trim();
  const status = TICKET_STATUSES.some((s) => s.key === statusRaw)
    ? statusRaw
    : "";

  const tickets = await prisma.ticket.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q
        ? {
            OR: [
              { subject: { contains: q, mode: "insensitive" } },
              { company: { name: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
    include: {
      company: { select: { name: true } },
      assignedTo: { select: { name: true } },
      _count: { select: { messages: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">
          Tickets
        </h1>
        <p className="mt-1 text-sm text-slatey">
          Every request and complaint from clients. Open one to reply and assign
          it to a team member.
        </p>
      </div>

      <form className="flex flex-wrap gap-3" action="/admin/tickets">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by subject or company…"
          className="w-full max-w-sm rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
        <select
          name="status"
          defaultValue={status}
          className="rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        >
          <option value="">All statuses</option>
          {TICKET_STATUSES.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg border border-ink/15 px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
        >
          Filter
        </button>
      </form>

      {tickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-10 text-center text-sm text-slatey">
          {q || status
            ? "No tickets match your filters."
            : "No tickets have been raised yet."}
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <Link
              key={t.id}
              href={`/admin/tickets/${t.id}`}
              className="block rounded-2xl border border-ink/10 bg-white p-5 shadow-card transition hover:border-brand/40"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-base font-bold text-ink">
                    {t.subject}
                  </h2>
                  <p className="mt-0.5 text-sm text-slatey">{t.company.name}</p>
                  <p className="mt-0.5 text-xs text-slatey">
                    {categoryLabel(t.category)} · {t._count.messages}{" "}
                    {t._count.messages === 1 ? "message" : "messages"} · Updated{" "}
                    {formatDateTime(t.updatedAt)}
                  </p>
                  <p className="mt-0.5 text-xs text-slatey">
                    {t.assignedTo
                      ? `Assigned to ${t.assignedTo.name}`
                      : "Unassigned"}
                  </p>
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
