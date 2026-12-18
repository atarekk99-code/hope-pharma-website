"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/portal", label: "Dashboard", exact: true },
  { href: "/portal/registrations", label: "Registrations" },
  { href: "/portal/documents", label: "Documents" },
  { href: "/portal/tickets", label: "Tickets" },
];

export function PortalNav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1 overflow-x-auto">
      {ITEMS.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
              active
                ? "bg-brand-soft text-brand-dark"
                : "text-slatey hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
