// Transactional email.
//
// Two delivery paths, chosen automatically:
//   1. SMTP (preferred) — send through the HOPE Pharma mailbox so messages
//      arrive from "@hope-pharma.com" with the sender name "HOPE Pharma".
//      Configure SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS.
//   2. Resend HTTP API (fallback) — used only if RESEND_API_KEY is set and no
//      SMTP host is configured.
//
// Until one of the two is configured every send becomes a graceful no-op, so
// the app keeps working with email switched off.
//
// Every attempt is also written to the EmailLog table, so a composed message is
// never lost: the admin "Outbox" shows it either way.

import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { prisma } from "@/lib/prisma";

export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export type SendResult = {
  ok: boolean;
  /** true when email is disabled (no provider configured). */
  skipped?: boolean;
  error?: string;
};

const SEND_TIMEOUT_MS = 8000;

/** The sender shown to recipients. Always branded as HOPE Pharma. */
const DEFAULT_FROM = "HOPE Pharma <gm@hope-pharma.com>";

function smtpHost(): string {
  return (process.env.SMTP_HOST ?? "").trim();
}

/** true when an SMTP mailbox is configured. */
function smtpConfigured(): boolean {
  return Boolean(
    smtpHost() &&
      (process.env.SMTP_USER ?? "").trim() &&
      (process.env.SMTP_PASS ?? "").trim()
  );
}

/** true when the Resend fallback is configured. */
function resendConfigured(): boolean {
  return Boolean((process.env.RESEND_API_KEY ?? "").trim());
}

/** true when email can actually be delivered by either path. */
export function emailConfigured(): boolean {
  return smtpConfigured() || resendConfigured();
}

/** Public base URL used to build links inside emails. */
export function appBaseUrl(): string {
  const value =
    process.env.APP_BASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    "https://hope-pharma.onrender.com";
  return value.replace(/\/+$/, "");
}

export function appUrl(path: string): string {
  return `${appBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function textToHtml(text: string): string {
  const logo = `${appBaseUrl()}/hope-pharma-mark.png`;
  const body = escapeHtml(text).replace(/\n/g, "<br/>");
  return [
    `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#1B1B1B">`,
    `<div style="padding-bottom:16px;margin-bottom:20px;border-bottom:1px solid #E5E7EB">`,
    `<img src="${logo}" alt="HOPE Pharma" width="64" height="64" style="display:block;width:64px;height:64px;border:0;outline:none;text-decoration:none" />`,
    `</div>`,
    `<div>${body}</div>`,
    `</div>`,
  ].join("");
}

function fromAddress(): string {
  return process.env.EMAIL_FROM?.trim() || DEFAULT_FROM;
}

/** Build an SMTP transporter from the environment. */
function smtpTransport(): Transporter {
  const port = Number(process.env.SMTP_PORT?.trim() || "587");
  // Implicit TLS is standard on 465; 587/25 use STARTTLS.
  const secure =
    (process.env.SMTP_SECURE ?? "").trim() === "true" || port === 465;
  return nodemailer.createTransport({
    host: smtpHost(),
    port,
    secure,
    auth: {
      user: (process.env.SMTP_USER ?? "").trim(),
      pass: (process.env.SMTP_PASS ?? "").trim(),
    },
    connectionTimeout: SEND_TIMEOUT_MS,
    greetingTimeout: SEND_TIMEOUT_MS,
    socketTimeout: SEND_TIMEOUT_MS,
  });
}

/** Best-effort record of a message. Never throws. */
async function record(
  msg: EmailMessage,
  status: "SENT" | "SKIPPED" | "FAILED",
  error?: string
): Promise<void> {
  try {
    await prisma.emailLog.create({
      data: {
        to: msg.to,
        subject: msg.subject,
        body: msg.text,
        status,
        error: error ?? null,
      },
    });
  } catch (err) {
    console.error("[email] could not record message", err);
  }
}

/** Send through the configured mailbox (SMTP). */
async function sendViaSmtp(msg: EmailMessage): Promise<void> {
  await smtpTransport().sendMail({
    from: fromAddress(),
    to: msg.to,
    subject: msg.subject,
    text: msg.text,
    html: msg.html ?? textToHtml(msg.text),
  });
}

/** Send through Resend's HTTP API. */
async function sendViaResend(msg: EmailMessage): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${(process.env.RESEND_API_KEY ?? "").trim()}`,
    },
    body: JSON.stringify({
      from: fromAddress(),
      to: [msg.to],
      subject: msg.subject,
      text: msg.text,
      html: msg.html ?? textToHtml(msg.text),
    }),
    signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("[email] provider rejected", res.status, detail);
    throw new Error(`provider-${res.status}`);
  }
}

/**
 * Send one email. Never throws — returns a result object so callers can ignore
 * failures without breaking the user-facing action that triggered the email.
 * Prefers SMTP; falls back to Resend when only that is configured.
 */
export async function sendEmail(msg: EmailMessage): Promise<SendResult> {
  if (!emailConfigured()) {
    console.info(
      `[email] not sent (no SMTP_HOST or RESEND_API_KEY) — recorded in Outbox: "${msg.subject}" -> ${msg.to}`
    );
    await record(msg, "SKIPPED");
    return { ok: false, skipped: true };
  }

  try {
    if (smtpConfigured()) {
      await sendViaSmtp(msg);
    } else {
      await sendViaResend(msg);
    }
    await record(msg, "SENT");
    return { ok: true };
  } catch (err) {
    console.error("[email] send failed", err);
    const error = err instanceof Error ? err.message : String(err);
    await record(msg, "FAILED", error);
    return { ok: false, error };
  }
}
