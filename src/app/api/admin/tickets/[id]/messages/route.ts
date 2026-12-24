import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { notifyTicketReply } from "@/lib/notify";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const me = await getCurrentUser();
  if (!me || !hasPermission(me, "tickets.manage")) {
    return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  }

  const ticket = await prisma.ticket.findUnique({
    where: { id: params.id },
    select: { id: true, status: true, assignedToId: true },
  });
  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const text = String(body?.body ?? "").trim();
  if (!text) {
    return NextResponse.json({ error: "Message cannot be empty." }, { status: 400 });
  }

  await prisma.ticketMessage.create({
    data: { ticketId: ticket.id, authorId: me.id, body: text, isStaff: true },
  });

  // Pick up the ticket: move it to "In progress" and, if unassigned, assign
  // the replying team member so the client knows who is handling it.
  await prisma.ticket.update({
    where: { id: ticket.id },
    data: {
      status: ticket.status === "OPEN" ? "IN_PROGRESS" : ticket.status,
      assignedToId: ticket.assignedToId ?? me.id,
      updatedAt: new Date(),
    },
  });

  // Email the client team members (no-op when email is not configured).
  await notifyTicketReply(ticket.id, text);

  return NextResponse.json({ ok: true });
}
