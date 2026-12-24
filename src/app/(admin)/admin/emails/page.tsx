import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateTime } from "@/lib/tickets";
import { emailConfigured } from "@/lib/email";

export const metadata = { title: "Email outbox" };
export const dynamic = "force-dynamic";

const STATUS_META: Record<string, { label: string; className: string }> = {
  SENT: { label: "Sent", className: "bg-emerald-50 text-emerald-700" },
  SKIPPED: { label: "Not sent", className: "bg-amber-50 text-amber-700" },
  FAILED: { label: "Failed", className: "bg-rose-50 text-rose-700" },
};

export default async function OutboxPage() {
  await requirePermission("outbox.view");
  const configured = emailConfigured();

  const [messages, total] = await Promise.all([
    prisma.emailLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
    prisma.emailLog.count(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">
          Email outbox
        </h1>
        <p className="mt-1 text-sm text-slatey">
          Every message the system has composed for clients — welcome and
          account-confirmation emails, registration updates, ticket replies and
          document requests.
        </p>
      </div>

      {configured ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800">
          <p className="font-semibold">Outgoing email is active.</p>
          <p className="mt-1">
            Messages below are delivered to recipients automatically and kept
            here as a record.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
          <p className="font-semibold">Outgoing email is not connected yet.</p>
          <p className="mt-1">
            Nothing is being delivered to clients right now, but every message is
            still saved here so nothing is lost — you can copy and forward any of
            them. Add a sending account (Resend key or SMTP) and these same
            messages start going out automatically.
          </p>
        </div>
      )}

      <p className="text-xs font-semibold uppercase tracking-wide text-slatey">
        {total === 0
          ? "No messages yet"
          : `Showing ${messages.length} of ${total} message${total === 1 ? "" : "s"}`}
      </p>

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-10 text-center text-sm text-slatey">
          Nothing here yet. Messages appear as soon as a client registers or the
          team sends an update.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => {
            const meta = STATUS_META[m.status] ?? {
              label: m.status,
              className: "bg-ink/5 text-slatey",
            };
            return (
              <details
                key={m.id}
                className="rounded-2xl border border-ink/10 bg-white p-5 shadow-card"
              >
                <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-ink">
                      {m.subject}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slatey">
                      To {m.to} · {formatDateTime(m.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide ${meta.className}`}
                  >
                    {meta.label}
                  </span>
                </summary>

                {m.error ? (
                  <p className="mt-3 rounded-lg bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
                    Error: {m.error}
                  </p>
                ) : null}

                <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-mist p-5 text-sm leading-relaxed text-ink">
                  {m.body}
                </pre>
              </details>
            );
          })}
        </div>
      )}
    </div>
  );
}
