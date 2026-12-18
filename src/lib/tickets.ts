import { type Tone } from "@/lib/registrations";

export const TICKET_CATEGORIES = [
  { key: "GENERAL", label: "General enquiry" },
  { key: "REGISTRATION", label: "Registration" },
  { key: "DOCUMENTS", label: "Documents" },
  { key: "BILLING", label: "Billing" },
  { key: "COMPLAINT", label: "Complaint" },
  { key: "OTHER", label: "Other" },
] as const;

export const CATEGORY_KEYS = TICKET_CATEGORIES.map((c) => c.key);

export function categoryLabel(key: string): string {
  return TICKET_CATEGORIES.find((c) => c.key === key)?.label ?? key;
}

export type PriorityMeta = { key: string; label: string; tone: Tone };

export const TICKET_PRIORITIES: PriorityMeta[] = [
  { key: "LOW", label: "Low", tone: "neutral" },
  { key: "NORMAL", label: "Normal", tone: "info" },
  { key: "HIGH", label: "High", tone: "warn" },
  { key: "URGENT", label: "Urgent", tone: "danger" },
];

export const PRIORITY_KEYS = TICKET_PRIORITIES.map((p) => p.key);

export function priorityMeta(key: string): PriorityMeta {
  return (
    TICKET_PRIORITIES.find((p) => p.key === key) ?? {
      key,
      label: key,
      tone: "neutral",
    }
  );
}

export type TicketStatusMeta = {
  key: string;
  label: string;
  tone: Tone;
  /** Whether the ticket still needs attention. */
  open: boolean;
};

export const TICKET_STATUSES: TicketStatusMeta[] = [
  { key: "OPEN", label: "Open", tone: "warn", open: true },
  { key: "IN_PROGRESS", label: "In progress", tone: "info", open: true },
  { key: "WAITING_CLIENT", label: "Waiting on you", tone: "warn", open: true },
  { key: "RESOLVED", label: "Resolved", tone: "success", open: false },
  { key: "CLOSED", label: "Closed", tone: "neutral", open: false },
];

export const TICKET_STATUS_KEYS = TICKET_STATUSES.map((s) => s.key);

export function ticketStatusMeta(key: string): TicketStatusMeta {
  return (
    TICKET_STATUSES.find((s) => s.key === key) ?? {
      key,
      label: key,
      tone: "neutral",
      open: false,
    }
  );
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
