import { portals, services, site } from "@/lib/site";

/**
 * Zero-cost, on-site assistant. It answers the most common visitor questions
 * using the same content the website is built from — no external API and no
 * cost. It can walk a visitor through each service step by step and list what
 * we need from them to get started.
 *
 * If an OPENAI_API_KEY is configured, the chat route upgrades to the live model
 * automatically and this file is not used.
 */

const CONTACT = `You can reach our team at ${site.contact.email} or ${site.contact.phones.join(
  " / "
)}.`;

/** The exact-requirements caveat we put after every checklist. */
const DOC_NOTE =
  "These are the typical items — the exact list depends on your product, dosage form and the authority involved. Our team confirms the precise requirements for your submission, and you can upload everything securely in the Client Portal.";

/** Formats a service answer as "how it works" + "what we need from you". */
function guide(
  intro: string,
  steps: string[],
  needs: string[],
  closing: string = DOC_NOTE
): string {
  return [
    intro,
    "",
    "How it works:",
    ...steps.map((s, i) => `${i + 1}. ${s}`),
    "",
    "What we need from you:",
    ...needs.map((n) => `• ${n}`),
    "",
    closing,
  ].join("\n");
}

const SERVICES_ANSWER = [
  "We support healthcare businesses across four main areas:",
  ...services.map((s) => `• ${s.title} — ${s.summary}`),
  "",
  "Ask me about any one of them and I'll walk you through the steps and what we need from you.",
].join("\n");

const REGULATORY_ANSWER = [
  "We manage product registration and follow-up with the UAE authorities:",
  ...portals.map((p) => `• ${p.name} (${p.code}) — ${p.note}`),
  "",
  "Which authority is right depends on your product. Ask me about a specific one — MOHAP, EDE, DHA or Dubai Municipality — and I'll explain the steps and requirements.",
].join("\n");

const CAPABILITIES_ANSWER = [
  "Happy to help. I can give you step-by-step guidance on:",
  "• Product registration with MOHAP, EDE, DHA or Dubai Municipality",
  "• EDE licensing and 3PL contracts",
  "• Pharmaceutical warehousing and cold-chain storage",
  "• Shipping, customs clearance and approvals",
  "• How to create an account and use the Client Portal",
  "",
  "Just ask, for example \"how do I register a product with MOHAP?\" or \"what documents do you need?\"",
].join("\n");

const GREETING_REPLY =
  "Hello! I'm the HOPE Pharma assistant. I can explain any of our services step by step — product registration (MOHAP, EDE, DHA, Dubai Municipality), EDE licensing and 3PL, warehousing, shipping and customs — and tell you exactly what we'd need from you. What would you like to know?";

const FALLBACK = `I'm not sure about that one, but I can help with product registration (MOHAP, EDE, DHA and Dubai Municipality), EDE licensing and 3PL, warehousing and cold chain, shipping and customs, or how to get started — including the steps involved and what we need from you.\n\nFor anything else, email us at ${site.contact.email} or call ${site.contact.phones.join(
  " / "
)}.`;

type Topic = {
  keywords: string[];
  answer: string;
  /**
   * Extra weight applied once a keyword matches. Naming an authority should
   * dominate, so a question mentioning MOHAP/EDE/DHA/Dubai Municipality gets
   * that authority's guidance rather than the generic overview.
   */
  boost?: number;
};

// Keywords are matched as whole words/phrases, so "hi" never matches "shipping".
// Specific topics are listed first so that, on a tie, the more targeted answer
// wins (e.g. "MOHAP registration" beats the generic registration guide).
const TOPICS: Topic[] = [
  {
    keywords: [
      "mohap",
      "mohap registration",
      "federal registration",
      "ministry of health",
      "ministry of health and prevention",
    ],
    boost: 10,
    answer: guide(
      "MOHAP (Ministry of Health & Prevention) handles federal product registration in the UAE.",
      [
        "We assess your product and confirm it needs federal MOHAP registration.",
        "We compile and validate the dossier against MOHAP requirements.",
        "We submit it and manage the review cycle on your behalf.",
        "We respond to any authority queries and follow through to approval.",
      ],
      [
        "Full product dossier — composition, specifications, CoA and stability data",
        "Manufacturer GMP certificate and manufacturing licence",
        "Product labelling and packaging artwork",
        "Certificate of Free Sale from the country of origin",
        "Company trade licence and a letter of authorisation",
      ]
    ),
  },
  {
    keywords: [
      "ede",
      "emirates drug establishment",
      "ede licence",
      "ede license",
      "establishment licence",
      "pharmaceutical licence",
      "import permit",
      "export permit",
      "wholesale licence",
    ],
    boost: 10,
    answer: guide(
      "The Emirates Drug Establishment (EDE) covers pharmaceutical establishments — licensing, import/export permits and the arrangements behind warehousing and distribution. Our 3PL contracts are built to satisfy EDE licensing requirements.",
      [
        "We review what your activity actually requires — a licence, a permit or a 3PL arrangement.",
        "We prepare the establishment file and supporting documents.",
        "We submit to EDE and follow the review through to approval.",
        "For 3PL, we put a structured, audit-ready agreement in place.",
      ],
      [
        "Company trade licence and establishment details",
        "Premises or warehouse details and layout, where applicable",
        "Responsible person and organisational structure",
        "Quality documentation — SOPs, temperature mapping and monitoring records",
        "The products and activities the licence should cover",
      ]
    ),
  },
  {
    keywords: [
      "dha",
      "dubai health authority",
      "dubai moh",
      "dubai health",
      "emirate level",
    ],
    boost: 10,
    answer: guide(
      "Dubai health authorities (Dubai MOH / DHA) handle emirate-level regulatory approvals in Dubai.",
      [
        "We confirm whether your product needs Dubai-level approval (and whether federal registration is also required).",
        "We prepare the dossier for the Dubai authority.",
        "We submit and manage the review and any queries.",
        "We follow through to approval and hand over the documentation.",
      ],
      [
        "Product details and dossier as for federal registration",
        "Manufacturer licence and GMP certificate",
        "Labelling and artwork",
        "Trade licence and authorisation letter",
        "Any existing approvals from other authorities",
      ],
      "Not sure whether you need federal or Dubai-level approval? We'll confirm the correct route for you."
    ),
  },
  {
    keywords: [
      "dubai municipality",
      "municipality",
      "municipal registration",
      "municipal approval",
    ],
    boost: 10,
    answer: guide(
      "Dubai Municipality handles municipal product registration and approvals — commonly for health, cosmetic and general consumer products.",
      [
        "We identify whether your product falls under municipal registration.",
        "We prepare the product file and the required documentation.",
        "We submit to Dubai Municipality and manage the review.",
        "We respond to queries and follow through to approval.",
      ],
      [
        "Product details — name, brand, ingredients and intended use",
        "Manufacturer and product documentation (CoA, specifications)",
        "Labelling, artwork and product images",
        "Free Sale Certificate, where applicable",
        "Company trade licence",
      ]
    ),
  },
  {
    keywords: [
      "register a product",
      "product registration",
      "registration process",
      "how does registration work",
      "how do i register",
      "register my product",
      "submit a product",
      "submission",
      "dossier",
      "registration",
      "regulatory",
      "approval",
      "approvals",
    ],
    answer: guide(
      "Here's how we take a product from dossier to approval with the UAE authorities.",
      [
        "You share the product details, plus any dossier or approvals you already have.",
        "We confirm the right authority and route — MOHAP, EDE, Dubai MOH / DHA or Dubai Municipality.",
        "We prepare and submit the dossier to that authority.",
        "We track the submission, answer queries and manage all follow-up.",
        "On approval we hand over the certificate and, if needed, arrange warehousing and customs release.",
      ],
      [
        "Product name, brand and manufacturer details",
        "Product dossier / technical file — specifications, CoA and stability data",
        "Manufacturer licence and GMP certificate",
        "Packaging artwork and labelling (Arabic/English as required)",
        "Certificate of Free Sale or existing approvals, if you have them",
      ],
      "Every status change appears in your Client Portal, so you can follow progress without calling."
    ),
  },
  {
    keywords: [
      "which authorities",
      "what authorities",
      "uae authorities",
      "authorities",
      "regulatory bodies",
      "who regulates",
      "government bodies",
    ],
    answer: REGULATORY_ANSWER,
  },
  {
    keywords: [
      "what documents",
      "documents needed",
      "what do you need",
      "what do you require",
      "requirements",
      "what is required",
      "what information",
      "checklist",
      "needed from me",
      "to get started",
    ],
    answer: [
      "Here's what we typically need to get a product registration moving:",
      "• Product name, brand and manufacturer details",
      "• Product dossier / technical file — specifications, CoA and stability data",
      "• Manufacturer licence and GMP certificate",
      "• Packaging artwork and labelling",
      "• Certificate of Free Sale or existing approvals, if available",
      "• Company trade licence and a letter of authorisation",
      "",
      DOC_NOTE,
    ].join("\n"),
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
      "monitoring",
      "thermal mapping",
    ],
    answer: guide(
      "We provide EDE-approved pharmaceutical warehousing and 3PL, including temperature-controlled storage supported by environmental monitoring and thermal mapping.",
      [
        "We review your storage conditions, volumes and handling needs.",
        "We agree a 3PL arrangement that fits EDE licensing requirements.",
        "We receive, store and handle your products under monitored conditions.",
        "We dispatch to your customers or distributors and keep you updated.",
      ],
      [
        "Product list with the storage temperature each needs (ambient, 2–8°C, frozen)",
        "Expected volumes and number of SKUs",
        "Expected inbound and outbound frequency",
        "Any special handling needs (controlled, hazardous, fragile)",
        "Licences and product documents you hold",
      ]
    ),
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
      "bill of lading",
      "waybill",
    ],
    answer: guide(
      "We coordinate shipping, customs clearance and the related approvals for imports and exports, so your shipments keep moving.",
      [
        "You share the shipment and product details.",
        "We check the registration status and any permit needed for release.",
        "We prepare and submit the customs documentation.",
        "We clear the shipment and coordinate delivery to your site.",
      ],
      [
        "Commercial invoice and packing list",
        "Bill of lading or air waybill",
        "Certificate of origin and Free Sale Certificate",
        "Product registration or import permit, where required",
        "HS codes and declared value",
      ]
    ),
  },
  {
    keywords: [
      "logistics",
      "integrated logistics",
      "supply chain",
      "coordination",
      "end to end",
    ],
    answer: guide(
      "Integrated logistics coordination brings storage, handling and distribution together, aligned to your commercial and compliance priorities.",
      [
        "We map out your requirements end to end.",
        "We agree the service scope and the records we'll keep.",
        "We coordinate storage, handling and distribution as one flow.",
        "We report progress and flag anything that needs your input.",
      ],
      [
        "Your products and expected volumes",
        "Where goods come from and where they need to go",
        "Any storage, handling or compliance constraints",
        "The reporting and visibility you'd like",
      ]
    ),
  },
  {
    keywords: [
      "how long",
      "timeline",
      "duration",
      "processing time",
      "how many days",
      "how many weeks",
      "when will",
      "lead time",
      "how soon",
    ],
    answer:
      "Timelines depend on the authority and the product. Once we've reviewed your dossier we give you a realistic estimate, and authority queries are the main thing that can extend it. You'll see progress live in your Client Portal, so you're never guessing.",
  },
  {
    keywords: [
      "what can you do",
      "what can you help",
      "how can you help",
      "help me with",
      "what topics",
      "options",
    ],
    answer: CAPABILITIES_ANSWER,
  },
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
    answer: `We prepare a tailored quote for each client based on the services and products involved. Tell us what you need and we'll put a quotation together — ${CONTACT}`,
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
    ],
    answer: SERVICES_ANSWER,
  },
  {
    keywords: [
      "get started",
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
      "start",
      "begin",
    ],
    answer: [
      "Getting started takes three steps:",
      "1. Create your free account in the Client Portal (/portal/register) — you'll get a welcome email confirming it.",
      "2. Tell us about your products or the service you need, or send a message from the Contact page (/contact).",
      "3. We review and come back with the route, the requirements and a quote.",
      "",
      `Prefer to talk first? ${CONTACT}`,
    ].join("\n"),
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
      "With a Client Portal account you can upload the documents we request securely, and see exactly what our team has asked for. Our team is notified as soon as you upload, so nothing sits waiting.",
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
      "Clients can raise a support ticket from the Client Portal and our team replies there — you can follow the whole conversation and its status in one place, and we'll email you when we respond.",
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
    // The authority boost only counts once a keyword has actually matched.
    if (score > 0 && topic.boost) score += topic.boost;
    if (score > 0 && (best === null || score > best.score)) {
      best = { score, answer: topic.answer };
    }
  }

  if (best) return best.answer;
  if (GREETINGS.some((g) => hay.includes(` ${g} `))) return GREETING_REPLY;
  return FALLBACK;
}
