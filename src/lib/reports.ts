import { prisma } from "@/lib/prisma";
import { PORTALS, STATUSES, statusMeta, type Tone } from "@/lib/registrations";

export type RangeKey = "30" | "90" | "365" | "all";

export const RANGES: { key: RangeKey; label: string }[] = [
  { key: "30", label: "Last 30 days" },
  { key: "90", label: "Last 90 days" },
  { key: "365", label: "Last 12 months" },
  { key: "all", label: "All time" },
];

export function parseRange(value: string | undefined): RangeKey {
  return RANGES.some((r) => r.key === value) ? (value as RangeKey) : "all";
}

export function rangeLabel(key: RangeKey): string {
  return RANGES.find((r) => r.key === key)?.label ?? "All time";
}

/** Inclusive lower bound for a range, or null for "all time". */
export function rangeStart(key: RangeKey): Date | null {
  if (key === "all") return null;
  const d = new Date();
  d.setDate(d.getDate() - Number(key));
  d.setHours(0, 0, 0, 0);
  return d;
}

const IN_PROGRESS = [
  "DRAFT",
  "DOCS_PENDING",
  "SUBMITTED",
  "UNDER_REVIEW",
  "QUERIES_OPEN",
  "ON_HOLD",
];

const OPEN_TICKET_STATUSES = ["OPEN", "IN_PROGRESS", "WAITING_CLIENT"];

export const TICKET_STATUSES: { key: string; label: string; tone: Tone }[] = [
  { key: "OPEN", label: "Open", tone: "info" },
  { key: "IN_PROGRESS", label: "In progress", tone: "info" },
  { key: "WAITING_CLIENT", label: "Waiting on client", tone: "warn" },
  { key: "RESOLVED", label: "Resolved", tone: "success" },
  { key: "CLOSED", label: "Closed", tone: "neutral" },
];

export const TICKET_PRIORITIES: { key: string; label: string; tone: Tone }[] = [
  { key: "URGENT", label: "Urgent", tone: "danger" },
  { key: "HIGH", label: "High", tone: "warn" },
  { key: "NORMAL", label: "Normal", tone: "info" },
  { key: "LOW", label: "Low", tone: "neutral" },
];

function share(count: number, total: number): number {
  return total === 0 ? 0 : Math.round((count / total) * 100);
}

export type Bar = {
  key: string;
  label: string;
  count: number;
  percent: number;
  tone: Tone;
};

export type Summary = {
  range: RangeKey;
  rangeLabel: string;
  totals: {
    products: number;
    registrations: number;
    approved: number;
    approvalRate: number;
    openTickets: number;
    resolvedTickets: number;
    clients: number;
    documentsAwaitingReview: number;
  };
  registrationStatus: Bar[];
  registrationByPortal: (Bar & { approved: number })[];
  monthly: { label: string; count: number }[];
  ticketStatus: Bar[];
  ticketPriority: Bar[];
};

/** Aggregate everything the reports dashboard needs in one place. */
export async function getSummary(range: RangeKey): Promise<Summary> {
  const since = rangeStart(range);
  const regWhere = since ? { updatedAt: { gte: since } } : {};
  const ticketWhere = since ? { updatedAt: { gte: since } } : {};
  const productWhere = since ? { createdAt: { gte: since } } : {};

  const [
    registrations,
    tickets,
    clients,
    documentsAwaitingReview,
    recentProducts,
    allProducts,
  ] = await Promise.all([
    prisma.registration.findMany({
      where: regWhere,
      select: { status: true, portal: true },
    }),
    prisma.ticket.findMany({
      where: ticketWhere,
      select: { status: true, priority: true },
    }),
    prisma.user.count({ where: { role: "CLIENT" } }),
    prisma.document.count({ where: { reviewStatus: "PENDING" } }),
    prisma.product.findMany({
      where: { ...productWhere, isArchived: false },
      select: { createdAt: true },
    }),
    prisma.product.count({ where: { isArchived: false } }),
  ]);

  const totalRegs = registrations.length;
  const approved = registrations.filter((r) => r.status === "APPROVED").length;

  const registrationStatus: Bar[] = STATUSES.map((s) => {
    const count = registrations.filter((r) => r.status === s.key).length;
    return {
      key: s.key,
      label: s.label,
      count,
      percent: share(count, totalRegs),
      tone: s.tone,
    };
  }).filter((b) => b.count > 0);

  const registrationByPortal = PORTALS.map((p) => {
    const forPortal = registrations.filter((r) => r.portal === p.key);
    const count = forPortal.length;
    return {
      key: p.key,
      label: p.short,
      count,
      approved: forPortal.filter((r) => r.status === "APPROVED").length,
      percent: share(count, totalRegs),
      tone: "info" as Tone,
    };
  }).filter((b) => b.count > 0);

  // Last 6 months of new registration projects.
  const monthly = buildMonthly(recentProducts.map((p) => p.createdAt));

  const totalTickets = tickets.length;
  const ticketStatus: Bar[] = TICKET_STATUSES.map((s) => {
    const count = tickets.filter((t) => t.status === s.key).length;
    return {
      key: s.key,
      label: s.label,
      count,
      percent: share(count, totalTickets),
      tone: s.tone,
    };
  }).filter((b) => b.count > 0);

  const ticketPriority: Bar[] = TICKET_PRIORITIES.map((p) => {
    const count = tickets.filter((t) => t.priority === p.key).length;
    return {
      key: p.key,
      label: p.label,
      count,
      percent: share(count, totalTickets),
      tone: p.tone,
    };
  }).filter((b) => b.count > 0);

  return {
    range,
    rangeLabel: rangeLabel(range),
    totals: {
      products: allProducts,
      registrations: totalRegs,
      approved,
      approvalRate: share(approved, totalRegs),
      openTickets: tickets.filter((t) => OPEN_TICKET_STATUSES.includes(t.status))
        .length,
      resolvedTickets: tickets.filter((t) =>
        ["RESOLVED", "CLOSED"].includes(t.status)
      ).length,
      clients,
      documentsAwaitingReview,
    },
    registrationStatus,
    registrationByPortal,
    monthly,
    ticketStatus,
    ticketPriority,
  };
}

function buildMonthly(dates: Date[]): { label: string; count: number }[] {
  const buckets: { label: string; count: number }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      label: d.toLocaleDateString("en-GB", { month: "short" }),
      count: 0,
    });
  }
  const firstBucket = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  for (const date of dates) {
    if (date < firstBucket) continue;
    const idx =
      (date.getFullYear() - firstBucket.getFullYear()) * 12 +
      (date.getMonth() - firstBucket.getMonth());
    if (idx >= 0 && idx < buckets.length) buckets[idx].count += 1;
  }
  return buckets;
}

/* ------------------------------- CSV export ------------------------------ */

export function toCsv(rows: (string | number | null | undefined)[][]): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const value = cell === null || cell === undefined ? "" : String(cell);
          return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
        })
        .join(",")
    )
    .join("\r\n");
}

function iso(value: Date | null | undefined): string {
  return value ? value.toISOString().slice(0, 10) : "";
}

export async function registrationRows(
  range: RangeKey
): Promise<(string | number)[][]> {
  const since = rangeStart(range);
  const registrations = await prisma.registration.findMany({
    where: since ? { updatedAt: { gte: since } } : {},
    orderBy: { updatedAt: "desc" },
    include: { product: { include: { company: true } } },
  });

  const header = [
    "Product",
    "Brand",
    "Company",
    "Authority",
    "Status",
    "Reference no.",
    "Submitted",
    "Expected",
    "Last updated",
  ];

  return [
    header,
    ...registrations.map((r) => [
      r.product?.name ?? "",
      r.product?.brandName ?? "",
      r.product?.company?.name ?? "",
      PORTALS.find((p) => p.key === r.portal)?.label ?? r.portal,
      statusMeta(r.status).label,
      r.referenceNo ?? "",
      iso(r.submittedAt),
      iso(r.expectedDate),
      iso(r.updatedAt),
    ]),
  ];
}

export async function ticketRows(
  range: RangeKey
): Promise<(string | number)[][]> {
  const since = rangeStart(range);
  const tickets = await prisma.ticket.findMany({
    where: since ? { updatedAt: { gte: since } } : {},
    orderBy: { updatedAt: "desc" },
    include: { company: true, assignedTo: true },
  });

  const header = [
    "Subject",
    "Company",
    "Category",
    "Priority",
    "Status",
    "Assigned to",
    "Created",
    "Last updated",
  ];

  return [
    header,
    ...tickets.map((t) => [
      t.subject,
      t.company?.name ?? "",
      t.category,
      TICKET_PRIORITIES.find((p) => p.key === t.priority)?.label ?? t.priority,
      TICKET_STATUSES.find((s) => s.key === t.status)?.label ?? t.status,
      t.assignedTo?.name ?? "Unassigned",
      iso(t.createdAt),
      iso(t.updatedAt),
    ]),
  ];
}
