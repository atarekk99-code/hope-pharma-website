import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { passwordFingerprint, verifyResetToken } from "@/lib/reset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const INVALID = "This reset link is invalid or has expired.";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const token = String(body?.token ?? "").trim();
  const password = String(body?.password ?? "");

  if (!token) {
    return NextResponse.json({ error: INVALID }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters." },
      { status: 400 }
    );
  }

  const payload = await verifyResetToken(token);
  if (!payload) {
    return NextResponse.json({ error: INVALID }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || !user.isActive) {
    return NextResponse.json({ error: INVALID }, { status: 400 });
  }

  // Single use: bound to the current password hash, so a replayed link fails.
  if (passwordFingerprint(user.passwordHash) !== payload.fp) {
    return NextResponse.json(
      { error: "This reset link has already been used." },
      { status: 400 }
    );
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(password) },
  });

  return NextResponse.json({ ok: true });
}
