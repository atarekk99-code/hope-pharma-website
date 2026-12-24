import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { STATUSES } from "@/lib/registrations";
import { notifyRegistrationStatus } from "@/lib/notify";

const STATUS_KEYS = STATUSES.map((s) => s.key);

function parseDate(value: unknown): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const me = await getCurrentUser();
  if (!me || !hasPermission(me, "registrations.manage")) {
    return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  }

  const registration = await prisma.registration.findUnique({
    where: { id: params.id },
  });
  if (!registration) {
    return NextResponse.json({ error: "Registration not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const status = String(body?.status ?? registration.status);
  if (!STATUS_KEYS.includes(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const data: {
    status: string;
    referenceNo?: string | null;
    submittedAt?: Date | null;
    expectedDate?: Date | null;
  } = { status };

  if (body?.referenceNo !== undefined) {
    data.referenceNo = String(body.referenceNo).trim() || null;
  }
  const submittedAt = parseDate(body?.submittedAt);
  if (submittedAt !== undefined) data.submittedAt = submittedAt;
  const expectedDate = parseDate(body?.expectedDate);
  if (expectedDate !== undefined) data.expectedDate = expectedDate;

  const note = String(body?.note ?? "").trim() || null;
  const statusChanged = status !== registration.status;

  const updated = await prisma.$transaction(async (tx) => {
    const r = await tx.registration.update({ where: { id: registration.id }, data });
    if (statusChanged || note) {
      await tx.registrationEvent.create({
        data: {
          registrationId: registration.id,
          status,
          note,
          actorId: me.id,
        },
      });
    }
    return r;
  });

  // Let the client know something changed (no-op when email is not configured).
  if (statusChanged) {
    await notifyRegistrationStatus(registration.id, note);
  }

  return NextResponse.json({ ok: true, registration: updated });
}