import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { signSession, COOKIE_NAME, cookieOptions } from "@/lib/session";
import { notifyWelcome } from "@/lib/notify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function POST(req: Request) {
  let body: Record<string, unknown> | null = null;
  try {
    body = await req.json();
  } catch {
    body = null;
  }

  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  const companyName = String(body?.company ?? "").trim();
  const phone = String(body?.phone ?? "").trim();

  if (!name || !email || !password) {
    return NextResponse.json(
      { error: "Name, email and password are required." },
      { status: 400 }
    );
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters." },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  // Every client account is tied to its own company record. This is the
  // security boundary: clients only ever see products belonging to their
  // company. We never auto-join an existing company by name.
  const company = await prisma.company.create({
    data: {
      name: companyName || name,
      contactEmail: email,
      phone: phone || null,
    },
  });

  const user = await prisma.user.create({
    data: {
      name,
      email,
      role: "CLIENT",
      passwordHash: await hashPassword(password),
      companyId: company.id,
    },
  });

  // Welcome the new client and confirm the account (no-op without email
  // configured — the message is still saved to the admin Outbox).
  await notifyWelcome({
    name: user.name,
    email: user.email,
    companyName: company.name,
  });

  const token = await signSession({
    sub: user.id,
    role: user.role,
    name: user.name,
    email: user.email,
  });

  const res = NextResponse.json({ ok: true, redirect: "/portal" });
  res.cookies.set(COOKIE_NAME, token, cookieOptions);
  return res;
}
