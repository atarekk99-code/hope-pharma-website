import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaff } from "@/lib/permissions";
import { readFile } from "@/lib/storage";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  }

  const doc = await prisma.document.findUnique({
    where: { id: params.id },
    include: { product: { select: { companyId: true } } },
  });

  // Return 404 (not 403) when the requester isn't allowed, so we never reveal
  // that a file exists for another company.
  if (!doc) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const allowed = isStaff(user.role)
    ? hasPermission(user, "documents.view")
    : user.companyId !== null && doc.product.companyId === user.companyId;

  if (!allowed) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  let buffer: Buffer;
  try {
    buffer = await readFile(doc.product.companyId, doc.storedName);
  } catch {
    return NextResponse.json({ error: "File is unavailable." }, { status: 404 });
  }

  const safeName = doc.fileName.replace(/["\\\r\n]/g, "_");
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": doc.mimeType || "application/octet-stream",
      "Content-Disposition": `inline; filename="${safeName}"`,
      "Content-Length": String(buffer.length),
      "Cache-Control": "private, no-store",
    },
  });
}
