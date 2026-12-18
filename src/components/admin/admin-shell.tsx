"use client";

import { useState } from "react";
import { Logo } from "@/components/logo";
import { LogoutButton } from "@/components/auth/logout-button";
import { AdminNav } from "@/components/admin/admin-nav";
import { ROLE_LABELS, type Role } from "@/lib/permissions";

export function AdminShell({
  name,
  role,
  permissions,
  children,
}: {
  name: string;
  role: string;
  permissions: string[];
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const roleLabel = ROLE_LABELS[role as Role] ?? role;

  return (
    <div className="flex min-h-screen bg-mist">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-brand-darker px-5 py-6 lg:flex">
        <div>
          <div className="px-1.5">
            <Logo variant="light" />
          </div>
          <p className="mt-6 px-1.5 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-white/40">
            Admin Console
          </p>
          <div className="mt-3">
            <AdminNav permissions={permissions} />
          </div>
        </div>
        <div className="border-t border-white/10 pt-4">
          <p className="truncate text-sm font-semibold text-white">{name}</p>
          <p className="text-xs text-white/50">{roleLabel}</p>
          <LogoutButton className="mt-2 text-xs font-semibold text-white/60 transition hover:text-white" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="flex items-center justify-between border-b border-ink/10 bg-white px-4 py-3 lg:hidden">
          <Logo />
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-ink/15"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d={open ? "M6 6l12 12M18 6L6 18" : "M3 6h18M3 12h18M3 18h18"}
                stroke="#1B1B1B"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        {open && (
          <div className="flex flex-col justify-between gap-6 bg-brand-darker px-5 py-5 lg:hidden">
            <AdminNav permissions={permissions} onNavigate={() => setOpen(false)} />
            <div className="border-t border-white/10 pt-4">
              <p className="truncate text-sm font-semibold text-white">{name}</p>
              <p className="text-xs text-white/50">{roleLabel}</p>
              <LogoutButton className="mt-2 text-xs font-semibold text-white/60 transition hover:text-white" />
            </div>
          </div>
        )}

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}
