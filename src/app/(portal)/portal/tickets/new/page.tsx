import Link from "next/link";
import { NewTicketForm } from "@/components/portal/new-ticket-form";

export const metadata = { title: "New ticket" };

export default function NewTicketPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/portal/tickets"
          className="text-sm font-semibold text-slatey transition hover:text-brand"
        >
          ← Tickets
        </Link>
        <h1 className="mt-3 font-display text-2xl font-extrabold text-ink">
          Open a ticket
        </h1>
        <p className="mt-1 text-sm text-slatey">
          Tell us what you need. A team member will be connected to your ticket
          and reply here.
        </p>
      </div>
      <NewTicketForm />
    </div>
  );
}
