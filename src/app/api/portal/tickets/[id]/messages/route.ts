import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ticketStatusMeta } from "@/lib/tickets";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "CLIENT" || !user.companyId) {
    return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  }

  // The ticket must belong to the caller's company.
  const ticket = await prisma.ticket.findFirst({
    where: { id: params.id, companyId: user.companyId },
    select: { id: true, status: true },
  });
  if (!ticket) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const text = String(body?.body ?? "").trim();
  if (!text) {
    return NextResponse.json({ error: "Message cannot be empty." }, { status: 400 });
  }

  await prisma.ticketMessage.create({
    data: { ticketId: ticket.id, authorId: user.id, body: text, isStaff: false },
  });

  // Replying to a finished ticket reopens it.
  if (!ticketStatusMeta(ticket.status).open) {
    await prisma.ticket.update({
      where: { id: ticket.id },
      data: { status: "OPEN" },
    });
  } else {
    await prisma.ticket.update({
      where: { id: ticket.id },
      data: { updatedAt: new Date() },
    });
  }

  return NextResponse.json({ ok: true });
}
