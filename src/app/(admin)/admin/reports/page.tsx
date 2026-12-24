import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { getSummary, RANGES, parseRange, type Bar } from "@/lib/reports";
import { TONE_BADGE, TONE_BAR, type Tone } from "@/lib/registrations";

export const metadata = { title: "Reports" };

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: { range?: string };
}) {
  await requirePermission("reports.view");
  const range = parseRange(searchParams.range);
  const s = await getSummary(range);

  const exportHref = (type: "registrations" | "tickets") =>
    `/api/admin/reports/export?type=${type}&range=${range}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">
            Reports &amp; analytics
          </h1>
          <p className="mt-1 text-sm text-slatey">
            Operational overview across registrations, tickets and clients.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={exportHref("registrations")}
            className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
          >
            Export registrations (CSV)
          </a>
          <a
            href={exportHref("tickets")}
            className="rounded-lg border border-ink/15 px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
          >
            Export tickets (CSV)
          </a>
        </div>
      </div>

      {/* Range selector */}
      <div className="flex flex-wrap gap-2">
        {RANGES.map((r) => (
          <Link
            key={r.key}
            href={`/admin/reports?range=${r.key}`}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              r.key === range
                ? "bg-brand text-white"
                : "bg-white text-slatey hover:text-brand"
            }`}
          >
            {r.label}
          </Link>
        ))}
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Approval rate"
          value={`${s.totals.approvalRate}%`}
          hint={`${s.totals.approved} of ${s.totals.registrations} submissions approved`}
        />
        <StatCard
          label="Registrations tracked"
          value={s.totals.registrations}
          hint={`${s.totals.products} active products`}
        />
        <StatCard
          label="Open tickets"
          value={s.totals.openTickets}
          hint={`${s.totals.resolvedTickets} resolved · ${s.rangeLabel}`}
        />
        <StatCard
          label="Client accounts"
          value={s.totals.clients}
          hint={`${s.totals.documentsAwaitingReview} documents awaiting review`}
        />
      </div>

      {/* Monthly trend */}
      <Card title="New registration projects" subtitle="Last 6 months">
        <MonthlyChart data={s.monthly} />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Registrations by authority" subtitle={s.rangeLabel}>
          {s.registrationByPortal.length === 0 ? (
            <Empty />
          ) : (
            <BarList
              bars={s.registrationByPortal}
              footnote={(b) =>
                `${(b as Bar & { approved: number }).approved} approved`
              }
            />
          )}
        </Card>

        <Card title="Registrations by status" subtitle={s.rangeLabel}>
          {s.registrationStatus.length === 0 ? (
            <Empty />
          ) : (
            <BarList bars={s.registrationStatus} />
          )}
        </Card>

        <Card title="Tickets by status" subtitle={s.rangeLabel}>
          {s.ticketStatus.length === 0 ? (
            <Empty />
          ) : (
            <BarList bars={s.ticketStatus} />
          )}
        </Card>

        <Card title="Tickets by priority" subtitle={s.rangeLabel}>
          {s.ticketPriority.length === 0 ? (
            <Empty />
          ) : (
            <BarList bars={s.ticketPriority} />
          )}
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-card">
      <p className="text-xs font-bold uppercase tracking-wide text-slatey">
        {label}
      </p>
      <p className="mt-2 font-display text-3xl font-extrabold text-ink">
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-slatey">{hint}</p> : null}
    </div>
  );
}

function Card({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-card">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-base font-bold text-ink">{title}</h2>
        {subtitle ? (
          <span className="text-xs text-slatey">{subtitle}</span>
        ) : null}
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Empty() {
  return (
    <p className="py-6 text-center text-sm text-slatey">
      No data for this period.
    </p>
  );
}

function BarList({
  bars,
  footnote,
}: {
  bars: Bar[];
  footnote?: (bar: Bar) => string;
}) {
  return (
    <ul className="space-y-3.5">
      {bars.map((b) => (
        <li key={b.key}>
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 font-medium text-ink">
              <span className={`h-2 w-2 rounded-full ${dotFor(b.tone)}`} />
              {b.label}
            </span>
            <span className="flex items-center gap-2 text-slatey">
              {footnote ? (
                <span className="text-xs">{footnote(b)}</span>
              ) : null}
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${TONE_BADGE[b.tone]}`}>
                {b.count}
              </span>
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink/5">
            <div
              className={`h-full rounded-full ${TONE_BAR[b.tone]}`}
              style={{ width: `${Math.max(b.percent, b.count > 0 ? 4 : 0)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function dotFor(tone: Tone): string {
  return TONE_BAR[tone];
}

function MonthlyChart({ data }: { data: { label: string; count: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="flex h-44 items-end gap-3">
      {data.map((d, i) => (
        <div key={`${d.label}-${i}`} className="flex flex-1 flex-col items-center gap-2">
          <span className="text-xs font-bold text-ink">{d.count}</span>
          <div className="flex w-full flex-1 items-end">
            <div
              className="w-full rounded-t-md bg-brand/80 transition-all"
              style={{ height: `${Math.max((d.count / max) * 100, d.count > 0 ? 6 : 2)}%` }}
            />
          </div>
          <span className="text-xs text-slatey">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
