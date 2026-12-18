import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { PRIORITY_KEYS, TICKET_STATUS_KEYS } from "@/lib/tickets";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const me = await getCurrentUser();
  if (!me || !hasPermission(me, "tickets.manage")) {
    return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  }

  const ticket = await prisma.ticket.findUnique({
    where: { id: params.id },
    select: { id: true },
  });
  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const data: {
    status?: string;
    priority?: string;
    assignedToId?: string | null;
  } = {};

  if (body?.status !== undefined) {
    const status = String(body.status);
    if (!TICKET_STATUS_KEYS.includes(status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }
    data.status = status;
  }

  if (body?.priority !== undefined) {
    const priority = String(body.priority);
    if (!PRIORITY_KEYS.includes(priority)) {
      return NextResponse.json({ error: "Invalid priority." }, { status: 400 });
    }
    data.priority = priority;
  }

  if (body?.assignedToId !== undefined) {
    const assignedToId = body.assignedToId ? String(body.assignedToId) : null;
    if (assignedToId) {
      const assignee = await prisma.user.findFirst({
        where: { id: assignedToId, role: { not: "CLIENT" }, isActive: true },
        select: { id: true },
      });
      if (!assignee) {
        return NextResponse.json(
          { error: "That team member cannot be assigned." },
          { status: 400 }
        );
      }
    }
    data.assignedToId = assignedToId;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  const updated = await prisma.ticket.update({
    where: { id: ticket.id },
    data,
  });

  return NextResponse.json({ ok: true, ticket: updated });
}
