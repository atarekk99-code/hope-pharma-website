import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signResetToken } from "@/lib/reset";
import { sendEmail, appUrl, emailConfigured } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({ where: { email } });

  // Only send when the account exists, but always answer the same way so people
  // cannot use this form to discover which email addresses are registered.
  if (user && user.isActive) {
    const token = await signResetToken(user.id, user.passwordHash);
    const link = appUrl(`/portal/reset?token=${encodeURIComponent(token)}`);
    await sendEmail({
      to: user.email,
      subject: "Reset your HOPE Pharma password",
      text: [
        `Hello ${user.name},`,
        "",
        "We received a request to reset your HOPE Pharma password.",
        "Choose a new password using the link below. It expires in 1 hour.",
        "",
        link,
        "",
        "If you did not request this, you can safely ignore this email —",
        "your password will not change.",
      ].join("\n"),
    });
  }

  return NextResponse.json({ ok: true, emailConfigured: emailConfigured() });
}
