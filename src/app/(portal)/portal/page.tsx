import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Dashboard" };

export default async function PortalDashboardPage() {
  const user = await requireUser();

  const products = user.companyId
    ? await prisma.product.findMany({
        where: { companyId: user.companyId, isArchived: false },
        include: { registrations: true },
        orderBy: { createdAt: "desc" },
      })
    : [];

  const activeCount = products.length;
  const approvedCount = products.filter(
    (p) =>
      p.registrations.length > 0 &&
      p.registrations.every((r) => r.status === "APPROVED")
  ).length;

  const [docsToUpload, activeTickets] = user.companyId
    ? await Promise.all([
        prisma.documentRequest.count({
          where: {
            status: "REQUESTED",
            product: { companyId: user.companyId },
          },
        }),
        prisma.ticket.count({
          where: {
            companyId: user.companyId,
            status: { in: ["OPEN", "IN_PROGRESS", "WAITING_CLIENT"] },
          },
        }),
      ])
    : [0, 0];

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-brand-darker p-6 text-white sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-light">
          Client Portal
        </p>
        <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
          Welcome, {user.name.split(" ")[0]}
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">
          {user.company?.name
            ? `${user.company.name} — track every registration and request here, no need to call for updates.`
            : "Track every registration and request here, no need to call for updates."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Registration projects" value={activeCount} />
        <Stat label="Fully approved" value={approvedCount} />
        <Stat label="Documents to upload" value={docsToUpload} />
        <Stat label="Active tickets" value={activeTickets} />
      </div>

      <div>
        <h2 className="mb-3 font-display text-lg font-bold text-ink">
          Your workspace
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Link
            href="/portal/registrations"
            className="rounded-2xl border border-brand/30 bg-brand-soft/50 p-5 transition hover:border-brand"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-ink">
                My Registrations
              </h3>
              <span className="rounded-full bg-brand px-2.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide text-white">
                Ready
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slatey">
              Follow the live status of each product through MOHAP, EDE and DHA.
            </p>
          </Link>

          <Link
            href="/portal/documents"
            className="rounded-2xl border border-ink/10 bg-white p-5 shadow-card transition hover:border-brand/40"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-ink">Documents</h3>
              <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide text-brand-dark">
                Ready
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slatey">
              See what our team has requested and upload files securely.
            </p>
          </Link>

          <Link
            href="/portal/tickets"
            className="rounded-2xl border border-ink/10 bg-white p-5 shadow-card transition hover:border-brand/40"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-ink">Tickets</h3>
              <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide text-brand-dark">
                Ready
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slatey">
              Raise a request or complaint and connect with a team member.
            </p>
          </Link>
        </div>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-ink">Your account</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-slatey">
              Name
            </dt>
            <dd className="mt-1 text-sm text-ink">{user.name}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-slatey">
              Email
            </dt>
            <dd className="mt-1 text-sm text-ink">{user.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-slatey">
              Company
            </dt>
            <dd className="mt-1 text-sm text-ink">
              {user.company?.name ?? "—"}
            </dd>
          </div>
        </dl>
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
