import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { PORTAL_KEYS } from "@/lib/registrations";

function optional(value: unknown): string | null {
  const s = String(value ?? "").trim();
  return s ? s : null;
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "CLIENT" || !user.companyId) {
    return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  if (!name) {
    return NextResponse.json(
      { error: "Product name is required." },
      { status: 400 }
    );
  }

  const portals: string[] = Array.isArray(body?.portals)
    ? body.portals.filter(
        (p: unknown): p is string =>
          typeof p === "string" && PORTAL_KEYS.includes(p as never)
      )
    : [];

  if (portals.length === 0) {
    return NextResponse.json(
      { error: "Select at least one authority to register with." },
      { status: 400 }
    );
  }

  const product = await prisma.product.create({
    data: {
      companyId: user.companyId,
      createdById: user.id,
      name,
      brandName: optional(body?.brandName),
      manufacturer: optional(body?.manufacturer),
      dosageForm: optional(body?.dosageForm),
      strength: optional(body?.strength),
      countryOfOrigin: optional(body?.countryOfOrigin),
      notes: optional(body?.notes),
      registrations: {
        create: portals.map((portal) => ({
          portal,
          status: "DRAFT",
          events: {
            create: {
              status: "DRAFT",
              note: "Request submitted by client.",
              actorId: user.id,
            },
          },
        })),
      },
    },
    select: { id: true },
  });

  return NextResponse.json({ ok: true, productId: product.id });
}
