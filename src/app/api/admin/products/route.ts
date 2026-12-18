import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { PORTAL_KEYS } from "@/lib/registrations";

function optional(value: unknown): string | null {
  const s = String(value ?? "").trim();
  return s ? s : null;
}

export async function POST(req: Request) {
  const me = await getCurrentUser();
  if (!me || !hasPermission(me, "registrations.manage")) {
    return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const companyId = String(body?.companyId ?? "").trim();
  const name = String(body?.name ?? "").trim();

  if (!companyId || !name) {
    return NextResponse.json(
      { error: "Company and product name are required." },
      { status: 400 }
    );
  }

  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) {
    return NextResponse.json({ error: "Company not found." }, { status: 404 });
  }

  const portals: string[] = Array.isArray(body?.portals)
    ? body.portals.filter(
        (p: unknown): p is string =>
          typeof p === "string" && PORTAL_KEYS.includes(p as never)
      )
    : [];

  if (portals.length === 0) {
    return NextResponse.json(
      { error: "Select at least one authority." },
      { status: 400 }
    );
  }

  const product = await prisma.product.create({
    data: {
      companyId,
      createdById: me.id,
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
              note: `Created by ${me.name} (HOPE Pharma team).`,
              actorId: me.id,
            },
          },
        })),
      },
    },
    select: { id: true },
  });

  return NextResponse.json({ ok: true, productId: product.id });
}
