import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { isStaff } from "@/lib/permissions";
import { LogoLink } from "@/components/logo";
import { LogoutButton } from "@/components/auth/logout-button";
import { PortalNav } from "@/components/portal/portal-nav";

export const metadata = { title: "Client Portal" };

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  if (isStaff(user.role)) redirect("/admin");

  return (
    <div className="flex min-h-screen flex-col bg-mist">
      <header className="border-b border-ink/10 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <LogoLink />
          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight text-ink">
                {user.name}
              </p>
              <p className="text-xs text-slatey">
                {user.company?.name ?? "Client"}
              </p>
            </div>
            <Link
              href="/"
              className="hidden text-sm font-semibold text-slatey transition hover:text-brand sm:block"
            >
              Website
            </Link>
            <LogoutButton className="rounded-lg border border-ink/15 px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand" />
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <PortalNav />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
        {children}
      </main>
    </div>
  );
}
