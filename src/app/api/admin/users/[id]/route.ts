import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hashPassword } from "@/lib/auth";
import { ALL_PERMISSIONS, hasPermission } from "@/lib/permissions";

function sanitizePermissions(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return input.filter(
    (v): v is string => typeof v === "string" && ALL_PERMISSIONS.includes(v)
  );
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const me = await getCurrentUser();
  if (!me || !hasPermission(me, "users.manage")) {
    return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  }

  const target = await prisma.user.findUnique({ where: { id: params.id } });
  if (!target) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }
  if (target.role === "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Super Admin accounts cannot be modified." },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => null);
  const data: Record<string, unknown> = {};

  if (typeof body?.name === "string" && body.name.trim()) {
    data.name = body.name.trim();
  }
  if (body?.role === "MANAGER" || body?.role === "STAFF") {
    data.role = body.role;
  }
  if (body?.permissions !== undefined) {
    data.permissions = JSON.stringify(sanitizePermissions(body.permissions));
  }
  if (typeof body?.isActive === "boolean") {
    if (body.isActive === false && target.id === me.id) {
      return NextResponse.json(
        { error: "You cannot deactivate your own account." },
        { status: 400 }
      );
    }
    data.isActive = body.isActive;
  }
  if (typeof body?.password === "string" && body.password) {
    if (body.password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }
    data.passwordHash = await hashPassword(body.password);
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  const user = await prisma.user.update({
    where: { id: target.id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      permissions: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ ok: true, user });
}
