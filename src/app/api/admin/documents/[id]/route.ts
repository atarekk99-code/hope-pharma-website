import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { REVIEW_STATUSES } from "@/lib/documents";

const REVIEW_KEYS = REVIEW_STATUSES.map((s) => s.key);

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const me = await getCurrentUser();
  if (!me || !hasPermission(me, "documents.manage")) {
    return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  }

  const doc = await prisma.document.findUnique({ where: { id: params.id } });
  if (!doc) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const reviewStatus = String(body?.reviewStatus ?? "");
  if (!REVIEW_KEYS.includes(reviewStatus)) {
    return NextResponse.json({ error: "Invalid review status." }, { status: 400 });
  }
  const reviewNote = String(body?.reviewNote ?? "").trim() || null;

  const updated = await prisma.$transaction(async (tx) => {
    const d = await tx.document.update({
      where: { id: doc.id },
      data: { reviewStatus, reviewNote },
    });
    // Reflect the outcome on the originating request, if any.
    if (doc.requestId && reviewStatus !== "PENDING") {
      await tx.documentRequest.update({
        where: { id: doc.requestId },
        data: { status: reviewStatus },
      });
    }
    return d;
  });

  return NextResponse.json({ ok: true, document: updated });
}
