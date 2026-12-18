import { TONE_BADGE } from "@/lib/registrations";
import { ticketStatusMeta, priorityMeta } from "@/lib/tickets";

export function TicketStatusBadge({ status }: { status: string }) {
  const meta = ticketStatusMeta(status);
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${TONE_BADGE[meta.tone]}`}
    >
      {meta.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const meta = priorityMeta(priority);
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${TONE_BADGE[meta.tone]}`}
    >
      {meta.label}
    </span>
  );
}
