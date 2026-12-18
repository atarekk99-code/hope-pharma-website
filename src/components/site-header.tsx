"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, site } from "@/lib/site";
import { LogoLink } from "@/components/logo";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50">
      {/* Contact strip */}
      <div className="hidden bg-charcoal text-white/80 md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-2 text-xs">
          <span className="tracking-wide">
            United Arab Emirates · Regulatory · Warehousing · 3PL
          </span>
          <div className="flex items-center gap-5">
            <a
              href={`mailto:${site.contact.email}`}
              className="transition hover:text-white"
            >
              {site.contact.email}
            </a>
            <span className="h-3 w-px bg-white/20" />
            <a
              href={`tel:${site.contact.phones[0].replace(/\s/g, "")}`}
              className="transition hover:text-white"
            >
              {site.contact.phones[0]}
            </a>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div
        className={`border-b transition-colors ${
          scrolled
            ? "border-ink/10 bg-white/95 backdrop-blur"
            : "border-transparent bg-white"
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <LogoLink />

          <nav className="hidden items-center gap-8 lg:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-semibold transition ${
                  isActive(item.href)
                    ? "text-brand"
                    : "text-ink/70 hover:text-brand"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              href="/portal/login"
              className="rounded-lg border border-ink/15 px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              Client Portal
            </Link>
            <Link
              href="/contact"
              className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark"
            >
              Get in touch
            </Link>
          </div>

          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-ink/15 lg:hidden"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              {open ? (
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="#1B1B1B"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M3 6h18M3 12h18M3 18h18"
                  stroke="#1B1B1B"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="border-t border-ink/10 bg-white lg:hidden">
            <div className="mx-auto flex max-w-6xl flex-col px-6 py-2">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`border-b border-ink/5 py-3 text-sm font-semibold ${
                    isActive(item.href) ? "text-brand" : "text-ink/80"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <div className="flex gap-3 py-4">
                <Link
                  href="/portal/login"
                  className="flex-1 rounded-lg border border-ink/15 py-2.5 text-center text-sm font-semibold"
                >
                  Client Portal
                </Link>
                <Link
                  href="/contact"
                  className="flex-1 rounded-lg bg-brand py-2.5 text-center text-sm font-semibold text-white"
                >
                  Get in touch
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
