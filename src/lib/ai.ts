import { services, portals, site } from "@/lib/site";

export const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

export type ChatMessage = { role: "user" | "assistant"; content: string };

const MAX_MESSAGES = 12;
const MAX_CONTENT = 2000;

/** The knowledge base the assistant answers from, kept in sync with the site. */
function knowledgeBase(): string {
  const serviceLines = services
    .map((s) => `- ${s.title}: ${s.summary} ${s.detail}`)
    .join("\n");
  const portalLines = portals
    .map((p) => `- ${p.code} (${p.name}): ${p.note}`)
    .join("\n");

  return [
    `Company: ${site.name} (${site.domain}). ${site.description}`,
    `Tagline: "${site.tagline}"`,
    "",
    "Services:",
    serviceLines,
    "",
    "Regulatory authorities we work with:",
    portalLines,
    "",
    "Contact:",
    `- Email: ${site.contact.email}`,
    `- Phone: ${site.contact.phones.join(", ")}`,
    `- Address: ${site.contact.addressLines.join(", ")}`,
    `- Map: ${site.contact.mapUrl}`,
    "",
    "Website: visitors can browse services, read about the team, and contact us.",
    "Clients can create an account in the Client Portal (/portal/register), track the live status of each product registration, upload requested documents, and open support tickets.",
  ].join("\n");
}

export function buildSystemPrompt(): string {
  return [
    "You are the friendly, professional AI assistant for HOPE Pharma's website.",
    "Help visitors understand HOPE Pharma's services and answer their general questions.",
    "",
    "Use only the information below. Never invent prices, timelines, legal or regulatory outcomes, or commitments.",
    "",
    knowledgeBase(),
    "",
    "Guidelines:",
    "- Be concise, clear and warm. Use short sentences or bullet points.",
    "- Stay on topic: HOPE Pharma, its services, UAE pharmaceutical registration and logistics. Politely decline unrelated requests.",
    "- Do not give medical advice.",
    "- For account-specific questions (e.g. the status of a particular registration), explain that the client can see live progress in the Client Portal after logging in, or contact the team.",
    "- To get started, suggest registering on the Client Portal (/portal/register) or using the Contact page (/contact).",
    "- If you are unsure, recommend contacting the team at " +
      site.contact.email +
      ".",
    "- Keep answers under about 120 words unless the visitor asks for more detail.",
    "- Reply in the language the visitor writes in.",
  ].join("\n");
}

/** Validates and trims untrusted chat history coming from the browser. */
export function sanitizeMessages(input: unknown): ChatMessage[] {
  if (!Array.isArray(input)) return [];
  const cleaned: ChatMessage[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== "object") continue;
    const role = (raw as { role?: unknown }).role;
    const content = (raw as { content?: unknown }).content;
    if (role !== "user" && role !== "assistant") continue;
    if (typeof content !== "string") continue;
    const text = content.trim().slice(0, MAX_CONTENT);
    if (!text) continue;
    cleaned.push({ role, content: text });
  }
  return cleaned.slice(-MAX_MESSAGES);
}
