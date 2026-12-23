import { portals, services, site } from "@/lib/site";

/**
 * Zero-cost, on-site assistant. It answers the most common visitor questions
 * using the same content the website is built from — no external API and no
 * cost. If an OPENAI_API_KEY is configured, the chat route upgrades to the
 * live model automatically and this file is not used.
 */

const CONTACT = `You can reach our team at ${site.contact.email} or ${site.contact.phones.join(
  " / "
)}.`;

const SERVICES_ANSWER = [
  "We support healthcare businesses across four main areas:",
  ...services.map((s) => `• ${s.title} — ${s.summary}`),
  "",
  "Would you like more detail on any of these?",
].join("\n");

const REGULATORY_ANSWER = [
  "We manage product registration and follow-up with the UAE authorities:",
  ...portals.map((p) => `• ${p.name} (${p.code}) — ${p.note}`),
  "",
  "Clients can follow the live status of each submission in the Client Portal.",
].join("\n");

const GREETING_REPLY =
  "Hello! I'm the HOPE Pharma assistant. I can help with our services, UAE product registration (MOHAP, EDE, DHA and Dubai Municipality), warehousing and 3PL, shipping and customs, or how to get started. What would you like to know?";

const FALLBACK = `I'm not sure about that one. I can help with our services, UAE product registration (MOHAP, EDE, DHA and Dubai Municipality), warehousing and 3PL, shipping and customs, or how to get started.\n\nFor anything else, email us at ${site.contact.email} or call ${site.contact.phones.join(
  " / "
)}.`;

type Topic = { keywords: string[]; answer: string };

// Keywords are matched as whole words/phrases, so "hi" never matches "shipping".
const TOPICS: Topic[] = [
  {
    keywords: [
      "contact",
      "email",
      "e mail",
      "phone",
      "call",
      "telephone",
      "reach you",
      "reach",
      "address",
      "location",
      "office",
      "where are you",
      "visit",
      "whatsapp",
      "talk to someone",
      "speak to someone",
    ],
    answer: `${CONTACT}\n\nOur office is at ${site.contact.addressLines.join(
      ", "
    )}.\n\nFind us on the map: ${site.contact.mapUrl}`,
  },
  {
    keywords: [
      "price",
      "pricing",
      "cost",
      "fee",
      "fees",
      "quotation",
      "quote",
      "how much",
      "charge",
      "charges",
    ],
    answer: `We prepare a tailored quote for each client based on the services and products involved. ${CONTACT}`,
  },
  {
    keywords: [
      "registration",
      "register",
      "regulatory",
      "mohap",
      "ede",
      "dha",
      "dubai municipality",
      "municipality",
      "approval",
      "approvals",
      "licence",
      "license",
      "dossier",
    ],
    answer: REGULATORY_ANSWER,
  },
  {
    keywords: [
      "warehouse",
      "warehousing",
      "storage",
      "cold chain",
      "cold storage",
      "temperature",
      "3pl",
      "third party",
      "third party logistics",
      "distribution",
    ],
    answer:
      "We provide pharmaceutical warehousing and third-party logistics (3PL), including temperature-controlled storage supported by environmental monitoring with thermal mapping. Our 3PL agreements are structured to meet EDE licensing requirements, with documented, audit-ready processes.",
  },
  {
    keywords: [
      "shipping",
      "shipment",
      "shipments",
      "customs",
      "clearance",
      "import",
      "export",
      "freight",
      "delivery",
      "logistics",
    ],
    answer:
      "We coordinate shipping, customs clearance and the related approvals for imports and exports, so your shipments keep moving without delays.",
  },
  {
    keywords: [
      "services",
      "service",
      "what do you do",
      "what do you offer",
      "what do you provide",
      "capabilities",
      "solutions",
      "help me with",
    ],
    answer: SERVICES_ANSWER,
  },
  {
    keywords: [
      "get started",
      "start",
      "become a client",
      "sign up",
      "signup",
      "create an account",
      "create account",
      "open an account",
      "onboard",
      "onboarding",
      "work with you",
      "new client",
      "begin",
    ],
    answer: `Getting started is simple: create an account in the Client Portal (/portal/register) or send us a message from the Contact page (/contact). ${CONTACT}`,
  },
  {
    keywords: [
      "portal",
      "client portal",
      "log in",
      "login",
      "my account",
      "dashboard",
      "track",
      "status",
      "my registration",
      "my product",
    ],
    answer:
      "Clients can log in to the Client Portal to follow the live status of every registration, upload requested documents and raise support tickets — no need to call for updates. Sign in at /portal/login or create an account at /portal/register.",
  },
  {
    keywords: [
      "upload",
      "document",
      "documents",
      "certificate",
      "certificates",
      "file",
      "files",
      "paperwork",
    ],
    answer:
      "With a Client Portal account you can upload requested documents securely and see exactly what our team has asked for. Our team is notified as soon as you upload.",
  },
  {
    keywords: [
      "ticket",
      "tickets",
      "support",
      "complaint",
      "complaints",
      "raise a request",
      "issue",
      "problem",
      "assistance",
    ],
    answer:
      "Clients can raise a support ticket from the Client Portal, and our team replies there — you can follow the whole conversation and its status in one place.",
  },
  {
    keywords: [
      "team",
      "who are you",
      "about",
      "company",
      "staff",
      "management",
      "history",
    ],
    answer: `${site.name} is a UAE-based pharmaceutical services company supporting healthcare businesses with regulatory support, warehousing and third-party logistics. You can meet our team on the Team page (/team).`,
  },
  {
    keywords: [
      "job",
      "jobs",
      "career",
      "careers",
      "hiring",
      "vacancy",
      "vacancies",
    ],
    answer: `We're always glad to hear from good people. Please send your CV to ${site.contact.email}.`,
  },
  {
    keywords: ["thank", "thanks", "thank you", "appreciate"],
    answer: "You're very welcome. Is there anything else I can help you with?",
  },
];

const GREETINGS = [
  "hi",
  "hello",
  "hey",
  "hiya",
  "good morning",
  "good afternoon",
  "good evening",
  "salam",
  "salaam",
];

/** Wraps the text in single spaces and strips punctuation so phrases match cleanly. */
function normalize(text: string): string {
  return (
    " " +
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ")
      .trim() +
    " "
  );
}

/** Returns the best matching answer for a visitor's question, or a helpful fallback. */
export function localAnswer(question: string): string {
  const hay = normalize(question);

  let best: { score: number; answer: string } | null = null;
  for (const topic of TOPICS) {
    let score = 0;
    for (const keyword of topic.keywords) {
      if (hay.includes(` ${keyword} `)) {
        // Longer phrases are more specific, so weight them higher.
        score += keyword.split(" ").length + 1;
      }
    }
    if (score > 0 && (best === null || score > best.score)) {
      best = { score, answer: topic.answer };
    }
  }

  if (best) return best.answer;
  if (GREETINGS.some((g) => hay.includes(` ${g} `))) return GREETING_REPLY;
  return FALLBACK;
}
