import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NewProductForm } from "@/components/admin/new-product-form";

export const metadata = { title: "New registration" };

export default async function AdminNewRegistrationPage() {
  await requirePermission("registrations.manage");

  const companies = await prisma.company.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/registrations"
          className="text-sm font-semibold text-slatey transition hover:text-brand"
        >
          ← Registrations
        </Link>
        <h1 className="mt-3 font-display text-2xl font-extrabold text-ink">
          New registration for a client
        </h1>
        <p className="mt-1 text-sm text-slatey">
          Create a registration project on behalf of a client company.
        </p>
      </div>
      <NewProductForm companies={companies} />
    </div>
  );
}
