import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { NewRegistrationForm } from "@/components/portal/new-registration-form";

export const metadata = { title: "New registration request" };

export default async function NewRegistrationPage() {
  await requireUser();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/portal/registrations"
          className="text-sm font-semibold text-slatey transition hover:text-brand"
        >
          ← My Registrations
        </Link>
        <h1 className="mt-3 font-display text-2xl font-extrabold text-ink">
          New registration request
        </h1>
        <p className="mt-1 text-sm text-slatey">
          Tell us about the product and where it needs to be registered. Our
          team will review and start the process.
        </p>
      </div>
      <NewRegistrationForm />
    </div>
  );
}
