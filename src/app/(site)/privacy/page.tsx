import { Container, PageHero, Section } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata = {
  title: "Privacy Policy",
  description:
    "How HOPE Pharma collects, uses and protects personal and business information.",
};

const LAST_UPDATED = "23 December 2026";

const sections: { heading: string; body: string[] }[] = [
  {
    heading: "1. Introduction",
    body: [
      `${site.legalName} ("HOPE Pharma", "we", "us") respects your privacy. This policy explains what information we collect when you visit our website, create a client account or use our client portal, and how we handle it.`,
      "By using our website and services you agree to the practices described in this policy.",
    ],
  },
  {
    heading: "2. Information we collect",
    body: [
      "Account information — your name, company name, email address and phone number when you register or when we create an account for you.",
      "Business and regulatory data — product details, dossier information and the documents you upload for product registration, warehousing or logistics activities.",
      "Communications — the content of tickets, messages and enquiries you send us.",
      "Technical data — basic information such as your IP address and browser type, used to keep the service secure and working.",
    ],
  },
  {
    heading: "3. How we use your information",
    body: [
      "To provide our services, including preparing and tracking product registrations with UAE authorities, operating warehousing and coordinating logistics.",
      "To give you visibility of status, documents and requests through your client portal.",
      "To communicate with you about your account, submissions, documents and support tickets.",
      "To keep our systems secure, prevent misuse and comply with applicable UAE laws and regulatory requirements.",
    ],
  },
  {
    heading: "4. Legal basis",
    body: [
      "We process information to perform our contract with you, to meet legal and regulatory obligations, and where we have a legitimate interest in operating and improving our services. Where required, we rely on your consent.",
    ],
  },
  {
    heading: "5. Sharing your information",
    body: [
      "We share information with regulatory authorities and other parties only where necessary to deliver the service you have asked for — for example submitting a registration or clearing a shipment.",
      "We do not sell your personal information. We only share it with service providers (such as hosting and email providers) who process it on our behalf under appropriate safeguards.",
    ],
  },
  {
    heading: "6. Security",
    body: [
      "Passwords are stored in encrypted form and never in plain text. Access to client records is restricted and every record is scoped to your own company, so other clients cannot see it.",
      "Uploaded files are stored privately and served only through authenticated links. While we take reasonable measures, no method of transmission or storage is completely secure.",
    ],
  },
  {
    heading: "7. Data retention",
    body: [
      "We keep your information for as long as your account is active and for as long as we need it to meet legal, regulatory and record-keeping obligations. When it is no longer needed, we delete or anonymise it.",
    ],
  },
  {
    heading: "8. Cookies",
    body: [
      "We use a small number of essential cookies to keep you signed in and to operate the portal securely. We do not use cookies for advertising.",
    ],
  },
  {
    heading: "9. Your rights",
    body: [
      "You may request access to, correction of, or deletion of your personal information, and you can ask us to restrict or object to certain processing. To make a request, contact us using the details below.",
    ],
  },
  {
    heading: "10. International transfers",
    body: [
      "Our services are operated from the United Arab Emirates. Where information is processed outside the UAE, we take steps to ensure it receives an adequate level of protection.",
    ],
  },
  {
    heading: "11. Changes to this policy",
    body: [
      "We may update this policy from time to time. The current version is always available on this page, with the date it was last updated shown above.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        intro={`Last updated ${LAST_UPDATED}`}
      />

      <Section>
        <Container className="max-w-3xl">
          <div className="space-y-10">
            {sections.map((s) => (
              <div key={s.heading}>
                <h2 className="font-display text-xl font-bold text-ink">
                  {s.heading}
                </h2>
                <div className="mt-3 space-y-3 leading-relaxed text-slatey">
                  {s.body.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </div>
            ))}

            <div>
              <h2 className="font-display text-xl font-bold text-ink">
                12. Contact us
              </h2>
              <div className="mt-3 space-y-3 leading-relaxed text-slatey">
                <p>
                  For any privacy question or request, contact us at{" "}
                  <a
                    href={`mailto:${site.contact.email}`}
                    className="font-semibold text-brand hover:text-brand-dark"
                  >
                    {site.contact.email}
                  </a>
                  .
                </p>
                <p>
                  {site.legalName}
                  <br />
                  {site.contact.addressLines.join(", ")}
                  <br />
                  {site.contact.phones.join(" · ")}
                </p>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
