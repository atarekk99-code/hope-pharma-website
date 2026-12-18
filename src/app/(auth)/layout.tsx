import Link from "next/link";
import { Logo } from "@/components/logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <aside className="relative hidden flex-col justify-between bg-brand-darker p-12 text-white lg:flex">
        <Logo variant="light" />
        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-brand-light">
            Client Portal
          </p>
          <h2 className="h-display max-w-md text-3xl font-extrabold leading-tight text-white">
            Track every registration, document and request in one place.
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/70">
            Follow the live status of your product submissions to MOHAP, EDE and
            Dubai health authorities — no need to call for updates.
          </p>
        </div>
        <p className="text-xs text-white/50">
          © {new Date().getFullYear()} HOPE Pharma. All rights reserved.
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex flex-col items-center justify-center bg-mist px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          {children}
          <Link
            href="/"
            className="mt-8 block text-center text-sm font-semibold text-slatey transition hover:text-brand"
          >
            ← Back to website
          </Link>
        </div>
      </main>
    </div>
  );
}
