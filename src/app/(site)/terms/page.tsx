import { Container, PageHero, Section } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata = {
  title: "Terms of Service",
  description:
    "The terms that govern your use of the HOPE Pharma website and client portal.",
};

const LAST_UPDATED = "23 December 2026";

const sections: { heading: string; body: string[] }[] = [
  {
    heading: "1. Agreement",
    body: [
      `These terms govern your access to and use of the ${site.legalName} website and client portal (the "Service"). By using the Service, you agree to these terms. If you do not agree, please do not use the Service.`,
    ],
  },
  {
    heading: "2. Accounts",
    body: [
      "You must provide accurate and complete information when creating an account, and keep your login credentials confidential.",
      "You are responsible for all activity that occurs under your account. Notify us immediately if you believe your account has been used without your authorisation.",
      "Client accounts are scoped to a single company. You must not attempt to access data belonging to other companies.",
    ],
  },
  {
    heading: "3. Use of the Service",
    body: [
      "The Service is provided to support product registration, warehousing and logistics activities. You agree to use it only for lawful purposes and in accordance with UAE law and applicable regulatory requirements.",
      "You must not misuse the Service, attempt to disrupt it, or upload content that is unlawful, misleading or infringes the rights of others.",
    ],
  },
  {
    heading: "4. Your content and documents",
    body: [
      "You retain ownership of the information and documents you upload. You grant us permission to store, process and share them only as needed to deliver the services you request — for example, submitting a dossier to a regulatory authority.",
      "You confirm that you have the right to share the documents you upload and that they are accurate to the best of your knowledge.",
    ],
  },
  {
    heading: "5. Services and engagement",
    body: [
      "Information on this website is provided for general information and does not constitute a binding offer. Specific services, timelines and fees are agreed separately in writing.",
      "Regulatory outcomes are determined by the relevant authorities. While we manage submissions and follow up diligently, we cannot guarantee approval or a particular processing time.",
    ],
  },
  {
    heading: "6. Intellectual property",
    body: [
      `All content on the Service, including text, graphics, logos and software, is owned by or licensed to ${site.legalName} and is protected by applicable law. You may not copy or reuse it without our written permission.`,
    ],
  },
  {
    heading: "7. Availability",
    body: [
      "We aim to keep the Service available at all times but do not guarantee uninterrupted access. We may update, suspend or withdraw parts of the Service for maintenance or improvement.",
    ],
  },
  {
    heading: "8. Limitation of liability",
    body: [
      "To the fullest extent permitted by law, we are not liable for indirect or consequential losses, or for loss of profit, arising from your use of the Service.",
      "Nothing in these terms excludes liability that cannot be excluded under applicable law.",
    ],
  },
  {
    heading: "9. Termination",
    body: [
      "We may suspend or close an account that breaches these terms or is used unlawfully. You may stop using the Service at any time; provisions that by their nature should survive will continue to apply.",
    ],
  },
  {
    heading: "10. Governing law",
    body: [
      "These terms are governed by the laws of the United Arab Emirates, and any dispute will be subject to the jurisdiction of the competent courts of the Emirate of Dubai.",
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Terms of Service"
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
                11. Contact us
              </h2>
              <div className="mt-3 space-y-3 leading-relaxed text-slatey">
                <p>
                  Questions about these terms? Contact us at{" "}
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
