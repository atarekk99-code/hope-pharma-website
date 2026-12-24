"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = {
  href: string;
  label: string;
  permission?: string;
  soon?: boolean;
};

export const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/registrations", label: "Registrations", permission: "registrations.view" },
  { href: "/admin/documents", label: "Documents", permission: "documents.view" },
  { href: "/admin/clients", label: "Clients", permission: "clients.view", soon: true },
  { href: "/admin/tickets", label: "Tickets", permission: "tickets.view" },
  { href: "/admin/reports", label: "Reports", permission: "reports.view" },
  { href: "/admin/emails", label: "Outbox", permission: "outbox.view" },
  { href: "/admin/users", label: "Users & Roles", permission: "users.manage" },
];

export function AdminNav({
  permissions,
  onNavigate,
}: {
  permissions: string[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const items = ADMIN_NAV.filter(
    (item) => !item.permission || permissions.includes(item.permission)
  );

  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        if (item.soon) {
          return (
            <span
              key={item.href}
              className="flex cursor-not-allowed items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium text-white/40"
            >
              {item.label}
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide text-white/60">
                Soon
              </span>
            </span>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center rounded-lg px-3.5 py-2.5 text-sm font-semibold transition ${
              active
                ? "bg-white/15 text-white"
                : "text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
