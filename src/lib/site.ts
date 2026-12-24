export const site = {
  name: "HOPE Pharma",
  legalName: "HOPE PHARMA",
  tagline: "Building trust. Delivering excellence. Empowering growth.",
  domain: "hope-pharma.com",
  description:
    "HOPE Pharma is a UAE-based pharmaceutical services company supporting healthcare businesses through integrated warehousing, regulatory support and third-party logistics (3PL).",
  contact: {
    email: "bd@hope-pharma.com",
    phones: ["+971 4 558 9702", "+971 52 242 2474"],
    mapUrl: "https://maps.app.goo.gl/YPDAwu92rwU7Cagx9",
    mapEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m3!2m1!1s25.2305637,55.5515102!6i15",
    addressLines: ["Altay Avenue – Warehouse 17 – Al Khawaneej 2"],
  },
};

export const nav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Team", href: "/team" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

/** Legal / trust pages linked from the footer. */
export const legalNav = [
  { label: "FAQ", href: "/faq" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

/** Short trust strip shown on the homepage. Grounded in our operations. */
export const certifications = [
  {
    title: "EDE-approved warehousing",
    text: "Our pharmaceutical warehouses operate under the approval and supervision of the Emirates Drug Establishment (EDE).",
  },
  {
    title: "Environmental monitoring",
    text: "Continuous temperature and humidity monitoring with excursion alerts across all storage areas.",
  },
  {
    title: "Thermal mapping",
    text: "Mapped and qualified storage zones with documented mapping studies for audit-ready records.",
  },
  {
    title: "Secure document handling",
    text: "Regulatory dossiers and client documents stored privately, access-controlled and company-isolated.",
  },
];

export const faq = [
  {
    q: "What does HOPE Pharma do?",
    a: "We are a UAE-based pharmaceutical services company. We support healthcare businesses with product registration across UAE authorities, pharmaceutical warehousing and third-party logistics (3PL), including shipping and customs clearance.",
  },
  {
    q: "Which UAE authorities do you register products with?",
    a: "We support submissions and follow-up with MOHAP (Ministry of Health & Prevention), the Emirates Drug Establishment (EDE), Dubai health authorities (Dubai MOH / DHA) and Dubai Municipality, as well as customs clearance for import and export.",
  },
  {
    q: "How does the registration process work?",
    a: "You share your product and dossier details, we prepare and submit to the relevant authorities, and then track each submission through review, any authority queries and final approval. Every status change is visible in your client portal so you never need to call for an update.",
  },
  {
    q: "Can I track my product status online?",
    a: "Yes. Once you have a client account you can sign in to the portal to see live status per authority — MOHAP, EDE, DHA, Dubai Municipality and customs — along with a progress view and full activity history.",
  },
  {
    q: "What documents will you ask me for?",
    a: "It depends on the product and the authority. Typical items include the product dossier, certificates of analysis, manufacturer and GMP documentation, and packaging artwork. Your team will request exactly what is needed inside the portal, and you can upload files directly there.",
  },
  {
    q: "Do you provide warehousing and logistics?",
    a: "Yes. We operate EDE-approved pharmaceutical warehousing with environmental monitoring and thermal mapping, and we coordinate 3PL, shipping and customs clearance to keep your products moving without delay.",
  },
  {
    q: "How do I create a client account?",
    a: "Use the 'Client Portal' button and choose 'Create an account'. Registration is quick and free, and your account is isolated to your own company — you only ever see your own data.",
  },
  {
    q: "How do I contact your team?",
    a: "Email bd@hope-pharma.com or call +971 4 558 9702. You can also raise a ticket from your portal for anything related to a registration, document or invoice, and we will respond there.",
  },
  {
    q: "How is my data protected?",
    a: "Accounts are protected by encrypted passwords, and every record is scoped to your own company so no other client can access it. Uploaded files are stored privately and served only through authenticated links. See our Privacy Policy for details.",
  },
];

export const services = [
  {
    id: "01",
    title: "Regulatory compliance & registration",
    summary:
      "Product registration support and guidance on UAE pharmaceutical regulations.",
    detail:
      "We manage submissions and follow-up across the UAE regulatory bodies — MOHAP, the Emirates Drug Establishment (EDE) and Dubai health authorities — so your products move from dossier to approval with clarity at every stage.",
  },
  {
    id: "02",
    title: "Integrated logistics coordination",
    summary:
      "Operational coordination tailored to client requirements.",
    detail:
      "End-to-end coordination across storage, handling and distribution, aligned to your commercial and compliance priorities.",
  },
  {
    id: "03",
    title: "3PL contracts for EDE licensing",
    summary:
      "Third-party logistics arrangements supporting EDE licensing requirements.",
    detail:
      "Structured 3PL agreements that satisfy EDE licensing requirements, with documented processes and audit-ready records.",
  },
  {
    id: "04",
    title: "Shipping, clearance & approvals",
    summary:
      "Support with shipping, clearance and relevant approval processes.",
    detail:
      "Import and export coordination, customs clearance and the approvals needed to keep shipments moving without delay.",
  },
];

export const portals = [
  { code: "MOHAP", name: "Ministry of Health & Prevention", note: "Federal product registration" },
  { code: "EDE", name: "Emirates Drug Establishment", note: "Pharmaceutical establishment & licensing" },
  { code: "DHA", name: "Dubai Health Authority / Dubai MOH", note: "Emirate-level regulatory approvals" },
  { code: "DM", name: "Dubai Municipality", note: "Municipal product registration & approvals" },
  { code: "Customs", name: "Customs & clearance", note: "Import, export & release approvals" },
];

export const team = [
  { name: "Ahmed Abdelaziz", role: "General Manager" },
  { name: "Tarek Elsayed", role: "Finance Manager" },
  { name: "Mahmoud Hesham", role: "Business Development Manager" },
  { name: "Lamis Abdelaziz", role: "Regulatory Affairs Manager" },
  { name: "Mostafa Nasr", role: "Regulatory / PV Manager" },
  { name: "Abdelrahman Eissa", role: "Logistics & Supply Chain" },
  { name: "Zaheer Hussein", role: "Logistics & Supply Chain" },
];

export const expertise = [
  {
    id: "01",
    title: "Integrated expertise",
    text: "Regulatory support, warehousing and logistics brought together to support your business.",
  },
  {
    id: "02",
    title: "Compliance first",
    text: "Processes aligned with UAE pharmaceutical requirements and audit-ready documentation.",
  },
  {
    id: "03",
    title: "Client-focused delivery",
    text: "Responsive communication and practical solutions built around your growth ambitions.",
  },
];
