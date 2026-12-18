import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { saveFile } from "@/lib/storage";
import { validateFile } from "@/lib/documents";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "CLIENT" || !user.companyId) {
    return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  }
  const companyId = user.companyId;

  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }

  const file = form.get("file");
  const productId = String(form.get("productId") ?? "");
  const requestIdRaw = form.get("requestId");
  const requestId = requestIdRaw ? String(requestIdRaw) : null;

  if (!(file instanceof File) || !productId) {
    return NextResponse.json(
      { error: "A file and product are required." },
      { status: 400 }
    );
  }

  const check = validateFile(file.name, file.size);
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  // The product must belong to the caller's company.
  const product = await prisma.product.findFirst({
    where: { id: productId, companyId },
    select: { id: true },
  });
  if (!product) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  // If fulfilling a request, it must belong to this product.
  if (requestId) {
    const request = await prisma.documentRequest.findFirst({
      where: { id: requestId, productId: product.id },
      select: { id: true },
    });
    if (!request) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
  }

  const { storedName, size } = await saveFile(companyId, file);

  const document = await prisma.document.create({
    data: {
      productId: product.id,
      requestId,
      fileName: file.name,
      storedName,
      mimeType: file.type || "application/octet-stream",
      size,
      uploadedById: user.id,
      reviewStatus: "PENDING",
    },
    select: { id: true, fileName: true, size: true, createdAt: true },
  });

  if (requestId) {
    await prisma.documentRequest.update({
      where: { id: requestId },
      data: { status: "UPLOADED" },
    });
  }

  return NextResponse.json({ ok: true, document });
}
