import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { notifyDocumentRequest } from "@/lib/notify";

export async function POST(req: Request) {
  const me = await getCurrentUser();
  if (!me || !hasPermission(me, "documents.manage")) {
    return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const productId = String(body?.productId ?? "").trim();
  const title = String(body?.title ?? "").trim();
  const instructions = String(body?.instructions ?? "").trim() || null;
  const dueDateRaw = String(body?.dueDate ?? "").trim();

  if (!productId || !title) {
    return NextResponse.json(
      { error: "Product and document title are required." },
      { status: 400 }
    );
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  let dueDate: Date | null = null;
  if (dueDateRaw) {
    const d = new Date(dueDateRaw);
    if (!Number.isNaN(d.getTime())) dueDate = d;
  }

  const request = await prisma.documentRequest.create({
    data: { productId, title, instructions, dueDate, requestedById: me.id },
    select: { id: true },
  });

  // Email the client so they know what to upload (no-op without email config).
  await notifyDocumentRequest(request.id);

  return NextResponse.json({ ok: true, request });
}
