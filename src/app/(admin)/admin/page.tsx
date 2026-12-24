import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { effectivePermissions, hasPermission } from "@/lib/permissions";

export const metadata = { title: "Dashboard" };

const MODULES = [
  { key: "registrations.view", href: "/admin/registrations", title: "Registrations", desc: "Live MOHAP, EDE, DHA, Dubai Municipality and customs status per product." },
  { key: "documents.view", href: "/admin/documents", title: "Documents", desc: "Request and review client uploads." },
  { key: "clients.view", href: "/admin/clients", title: "Clients", desc: "Companies and their contacts.", soon: true },
  { key: "tickets.view", href: "/admin/tickets", title: "Tickets", desc: "Support requests and complaints." },
  { key: "reports.view", href: "/admin/reports", title: "Reports & analytics", desc: "Approval rates, trends and CSV exports." },
];

export default async function AdminDashboardPage() {
  const user = await requireStaff();

  const [staffCount, clientCount, activeRegs, openTickets] = await Promise.all([
    prisma.user.count({ where: { role: { in: ["SUPER_ADMIN", "MANAGER", "STAFF"] } } }),
    prisma.user.count({ where: { role: "CLIENT" } }),
    prisma.registration.count({
      where: {
        status: {
          in: ["SUBMITTED", "UNDER_REVIEW", "QUERIES_OPEN", "DOCS_PENDING", "ON_HOLD"],
        },
      },
    }),
    prisma.ticket.count({
      where: { status: { in: ["OPEN", "IN_PROGRESS", "WAITING_CLIENT"] } },
    }),
  ]);

  const perms = effectivePermissions(user);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">
          Welcome, {user.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-slatey">
          This is your operations console. Modules unlock as we build them
          together.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Team members" value={staffCount} />
        <Stat label="Client accounts" value={clientCount} />
        <Stat label="Registrations in progress" value={activeRegs} />
        <Stat label="Open tickets" value={openTickets} />
      </div>

      <div>
        <h2 className="mb-3 font-display text-lg font-bold text-ink">Modules</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {MODULES.map((m) => {
            const allowed = hasPermission(user, m.key);
            const active = allowed && !m.soon;
            const badge = m.soon ? "Soon" : allowed ? "Ready" : "No access";
            const inner = (
              <>
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-ink">{m.title}</h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide ${
                      active
                        ? "bg-brand text-white"
                        : "bg-brand-soft text-brand-dark"
                    }`}
                  >
                    {badge}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slatey">
                  {m.desc}
                </p>
                {!allowed && !m.soon ? (
                  <p className="mt-3 text-xs font-semibold text-brand">
                    No access — ask your Super Admin.
                  </p>
                ) : null}
              </>
            );

            return active ? (
              <Link
                key={m.title}
                href={m.href}
                className="rounded-2xl border border-ink/10 bg-white p-5 shadow-card transition hover:border-brand/40"
              >
                {inner}
              </Link>
            ) : (
              <div
                key={m.title}
                className="rounded-2xl border border-ink/10 bg-white p-5 opacity-60"
              >
                {inner}
              </div>
            );
          })}

          {perms.includes("users.manage") ? (
            <Link
              href="/admin/users"
              className="rounded-2xl border border-brand/30 bg-brand-soft/50 p-5 transition hover:border-brand"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-ink">
                  Users &amp; Roles
                </h3>
                <span className="rounded-full bg-brand px-2.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide text-white">
                  Ready
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slatey">
                Create team members and grant limited authorities.
              </p>
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-card">
      <p className="text-xs font-bold uppercase tracking-wide text-slatey">
        {label}
      </p>
      <p className="mt-2 font-display text-3xl font-extrabold text-ink">
        {value}
      </p>
    </div>
  );
}
