export type PortalKey = "MOHAP" | "EDE" | "DHA" | "DM" | "CUSTOMS";

export const PORTALS: { key: PortalKey; label: string; short: string }[] = [
  { key: "MOHAP", label: "MOHAP", short: "MOHAP" },
  { key: "EDE", label: "EDE", short: "EDE" },
  { key: "DHA", label: "Dubai MOH / DHA", short: "DHA" },
  { key: "DM", label: "Dubai Municipality", short: "DM" },
  { key: "CUSTOMS", label: "Customs & Clearance", short: "Customs" },
];

export const PORTAL_KEYS = PORTALS.map((p) => p.key);

export function portalLabel(key: string): string {
  return PORTALS.find((p) => p.key === key)?.label ?? key;
}

export type Tone = "neutral" | "info" | "warn" | "success" | "danger";

export type StatusMeta = {
  key: string;
  label: string;
  tone: Tone;
  /** Rough completion weight, used for the progress bar. */
  progress: number;
};

export const STATUSES: StatusMeta[] = [
  { key: "DRAFT", label: "Not started", tone: "neutral", progress: 5 },
  { key: "DOCS_PENDING", label: "Documents pending", tone: "warn", progress: 20 },
  { key: "SUBMITTED", label: "Submitted", tone: "info", progress: 40 },
  { key: "UNDER_REVIEW", label: "Under review", tone: "info", progress: 60 },
  { key: "QUERIES_OPEN", label: "Authority queries", tone: "warn", progress: 70 },
  { key: "APPROVED", label: "Approved", tone: "success", progress: 100 },
  { key: "REJECTED", label: "Rejected", tone: "danger", progress: 100 },
  { key: "ON_HOLD", label: "On hold", tone: "neutral", progress: 45 },
];

export function statusMeta(key: string): StatusMeta {
  return (
    STATUSES.find((s) => s.key === key) ?? {
      key,
      label: key,
      tone: "neutral",
      progress: 0,
    }
  );
}

export const TONE_BADGE: Record<Tone, string> = {
  neutral: "bg-ink/5 text-slatey",
  info: "bg-sky-50 text-sky-700",
  warn: "bg-amber-50 text-amber-700",
  success: "bg-emerald-50 text-emerald-700",
  danger: "bg-rose-50 text-rose-700",
};

export const TONE_BAR: Record<Tone, string> = {
  neutral: "bg-ink/30",
  info: "bg-sky-500",
  warn: "bg-amber-500",
  success: "bg-emerald-500",
  danger: "bg-rose-500",
};

/** Overall progress of a product = average across its registrations. */
export function overallProgress(
  registrations: { status: string }[]
): { percent: number; label: string; tone: Tone } {
  if (registrations.length === 0) {
    return { percent: 0, label: "No portals", tone: "neutral" };
  }
  const percent = Math.round(
    registrations.reduce((sum, r) => sum + statusMeta(r.status).progress, 0) /
      registrations.length
  );
  const rejected = registrations.some((r) => r.status === "REJECTED");
  const approved = registrations.every((r) => r.status === "APPROVED");
  const tone: Tone = approved ? "success" : rejected ? "danger" : percent >= 40 ? "info" : "warn";
  const label = approved
    ? "Fully approved"
    : percent >= 60
      ? "In progress"
      : percent >= 25
        ? "Submitted"
        : "Getting started";
  return { percent, label, tone };
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
