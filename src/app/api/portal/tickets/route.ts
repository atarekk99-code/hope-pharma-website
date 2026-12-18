import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CATEGORY_KEYS, PRIORITY_KEYS } from "@/lib/tickets";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "CLIENT" || !user.companyId) {
    return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const subject = String(body?.subject ?? "").trim();
  const message = String(body?.message ?? "").trim();
  const category = String(body?.category ?? "GENERAL");
  const priority = String(body?.priority ?? "NORMAL");

  if (!subject || !message) {
    return NextResponse.json(
      { error: "A subject and a message are required." },
      { status: 400 }
    );
  }

  const ticket = await prisma.ticket.create({
    data: {
      companyId: user.companyId,
      createdById: user.id,
      subject,
      category: CATEGORY_KEYS.includes(category as never) ? category : "GENERAL",
      priority: PRIORITY_KEYS.includes(priority as never) ? priority : "NORMAL",
      messages: {
        create: { authorId: user.id, body: message, isStaff: false },
      },
    },
    select: { id: true },
  });

  return NextResponse.json({ ok: true, ticketId: ticket.id });
}
