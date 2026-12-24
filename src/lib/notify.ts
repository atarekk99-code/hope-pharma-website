// Notification helpers. Each function looks up the right client recipients,
// composes a plain-text message and sends it — never throwing, so a failed
// email can never break the action that triggered it.

import { prisma } from "@/lib/prisma";
import { sendEmail, appUrl } from "@/lib/email";
import { portalLabel, statusMeta } from "@/lib/registrations";

/** Every active client user belonging to a company. */
async function companyRecipients(companyId: string) {
  return prisma.user.findMany({
    where: { companyId, role: "CLIENT", isActive: true },
    select: { email: true, name: true },
  });
}

async function sendToCompany(companyId: string, subject: string, text: string) {
  const recipients = await companyRecipients(companyId).catch(() => []);
  await Promise.allSettled(
    recipients.map((r) => sendEmail({ to: r.email, subject, text }))
  );
}

/** Join lines, dropping only the null placeholders (keeps blank spacer lines). */
function lines(...parts: (string | null)[]): string {
  return parts.filter((p): p is string => p !== null).join("\n");
}

const SIGNATURE = ["—", "HOPE Pharma", "Regulatory · Warehousing · 3PL"].join("\n");

/** A new client account was created — welcome them and confirm it. */
export async function notifyWelcome(user: {
  name: string;
  email: string;
  companyName?: string | null;
}): Promise<void> {
  try {
    const firstName = user.name.split(" ")[0] || user.name;
    const subject = "Welcome to HOPE Pharma — your account is ready";

    const text = lines(
      `Hello ${firstName},`,
      "",
      "Welcome to HOPE Pharma, and thank you for creating an account.",
      user.companyName
        ? `Your account for ${user.companyName} has been created successfully.`
        : "Your account has been created successfully.",
      "",
      "With your account you can:",
      "  • Track MOHAP, EDE, DHA, Dubai Municipality and customs status live",
      "  • Upload the documents we request, securely",
      "  • Raise tickets and message our team directly",
      "",
      "Sign in any time:",
      appUrl("/portal/login"),
      "",
      "If you have any questions, just reply to this email and we'll help.",
      "",
      SIGNATURE
    );

    await sendEmail({ to: user.email, subject, text });
  } catch (err) {
    console.error("[notify] welcome failed", err);
  }
}

/** A registration submission changed status. */
export async function notifyRegistrationStatus(
  registrationId: string,
  note: string | null
): Promise<void> {
  try {
    const reg = await prisma.registration.findUnique({
      where: { id: registrationId },
      include: { product: { include: { company: true } } },
    });
    if (!reg?.product?.company) return;

    const meta = statusMeta(reg.status);
    const authority = portalLabel(reg.portal);
    const subject = `${reg.product.name} — ${meta.label} (${authority})`;

    const text = lines(
      "Hello,",
      "",
      `There is an update on your registration project "${reg.product.name}".`,
      "",
      `Authority: ${authority}`,
      `New status: ${meta.label}`,
      reg.referenceNo ? `Reference no.: ${reg.referenceNo}` : null,
      note ? `Note from our team: ${note}` : null,
      "",
      `View the full timeline in your portal:`,
      appUrl(`/portal/registrations/${reg.productId}`),
      "",
      SIGNATURE
    );

    await sendToCompany(reg.product.company.id, subject, text);
  } catch (err) {
    console.error("[notify] registration status failed", err);
  }
}

/** A team member replied on a support ticket. */
export async function notifyTicketReply(
  ticketId: string,
  body: string
): Promise<void> {
  try {
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      select: { id: true, subject: true, companyId: true },
    });
    if (!ticket) return;

    const subject = `Re: ${ticket.subject}`;
    const text = lines(
      "Hello,",
      "",
      `Our team has replied to your ticket "${ticket.subject}":`,
      "",
      body,
      "",
      "Reply in your portal:",
      appUrl(`/portal/tickets/${ticket.id}`),
      "",
      SIGNATURE
    );

    await sendToCompany(ticket.companyId, subject, text);
  } catch (err) {
    console.error("[notify] ticket reply failed", err);
  }
}

/** The team requested a document from the client. */
export async function notifyDocumentRequest(requestId: string): Promise<void> {
  try {
    const req = await prisma.documentRequest.findUnique({
      where: { id: requestId },
      include: { product: { include: { company: true } } },
    });
    if (!req?.product?.company) return;

    const subject = `Document requested: ${req.title}`;
    const text = lines(
      "Hello,",
      "",
      `We need a document for your product "${req.product.name}":`,
      "",
      `Document: ${req.title}`,
      req.instructions ? `Instructions: ${req.instructions}` : null,
      req.dueDate
        ? `Please provide it by: ${req.dueDate.toISOString().slice(0, 10)}`
        : null,
      "",
      "Upload it securely in your portal:",
      appUrl(`/portal/registrations/${req.productId}`),
      "",
      SIGNATURE
    );

    await sendToCompany(req.product.company.id, subject, text);
  } catch (err) {
    console.error("[notify] document request failed", err);
  }
}
