import { Container, PageHero, Section } from "@/components/ui";
import { ContactForm } from "@/components/contact-form";
import { site } from "@/lib/site";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  const details: {
    label: string;
    value: string;
    href?: string;
    hint?: string;
  }[] = [
    {
      label: "Business enquiries",
      value: site.contact.email,
      href: `mailto:${site.contact.email}`,
    },
    {
      label: "Phone",
      value: site.contact.phones.join("  ·  "),
      href: `tel:${site.contact.phones[0].replace(/\s/g, "")}`,
    },
    {
      label: "Location",
      value: site.contact.addressLines.join(", "),
      href: site.contact.mapUrl,
      hint: "Open in Google Maps",
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Let's move forward together."
        intro="We welcome meaningful partnerships and new opportunities. Reach out to discover how HOPE Pharma can support your business."
      />

      <Section>
        <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-5">
            {details.map((d) => (
              <div
                key={d.label}
                className="rounded-xl border border-ink/5 bg-white p-6 shadow-card"
              >
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">
                  {d.label}
                </p>
                {d.href ? (
                  <a
                    href={d.href}
                    target={d.href.startsWith("http") ? "_blank" : undefined}
                    rel={
                      d.href.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="mt-2 block text-lg font-semibold text-ink transition hover:text-brand"
                  >
                    {d.value}
                    {d.hint ? (
                      <span className="mt-1 block text-xs font-bold uppercase tracking-[0.15em] text-brand">
                        {d.hint} ↗
                      </span>
                    ) : null}
                  </a>
                ) : (
                  <p className="mt-2 text-lg font-semibold text-ink">
                    {d.value}
                  </p>
                )}
              </div>
            ))}
            <div className="rounded-xl bg-mist p-6 text-sm leading-relaxed text-slatey">
              Prefer the portal? Existing clients can raise a request or track a
              registration directly from the{" "}
              <a href="/portal/login" className="font-semibold text-brand">
                Client Portal
              </a>
              .
            </div>
          </div>

          <div className="rounded-2xl border border-ink/5 bg-white p-7 shadow-card sm:p-9">
            <h2 className="font-display text-2xl font-bold">
              Send us a message
            </h2>
            <p className="mt-2 text-sm text-slatey">
              Tell us about your product or requirement and our team will get
              back to you shortly.
            </p>
            <ContactForm />
          </div>
        </Container>
      </Section>

      <Section className="pt-0">
        <Container>
          <div className="overflow-hidden rounded-2xl border border-ink/5 shadow-card">
            <iframe
              title="HOPE Pharma location on Google Maps"
              src={site.contact.mapEmbedUrl}
              className="h-[360px] w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Container>
      </Section>
    </>
  );
}
