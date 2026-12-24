import Link from "next/link";
import { Container, Eyebrow, PageHero, Section, SectionTitle } from "@/components/ui";
import { faq, site } from "@/lib/site";

export const metadata = {
  title: "Frequently asked questions",
  description:
    "Answers about UAE product registration, warehousing, 3PL and the HOPE Pharma client portal.",
};

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="Help centre"
        title="Frequently asked questions"
        intro="Everything you need to know about our services, the UAE registration process and your client portal. Still unsure? Our team is one message away."
      />

      <Section>
        <Container className="max-w-3xl">
          <div className="divide-y divide-ink/10 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-card">
            {faq.map((item) => (
              <details key={item.q} className="group px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-left">
                  <span className="font-display text-[1.05rem] font-bold text-ink">
                    {item.q}
                  </span>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand transition group-open:rotate-45">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 5v14M5 12h14"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </summary>
                <p className="mt-3 leading-relaxed text-slatey">{item.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="bg-mist">
        <Container className="max-w-3xl">
          <Eyebrow>Still need help?</Eyebrow>
          <SectionTitle>Talk to a real person.</SectionTitle>
          <p className="mt-5 leading-relaxed text-slatey">
            Our regulatory, warehousing and logistics teams are happy to help.
            Reach us at{" "}
            <a
              href={`mailto:${site.contact.email}`}
              className="font-semibold text-brand hover:text-brand-dark"
            >
              {site.contact.email}
            </a>{" "}
            or call {site.contact.phones.join(" · ")}.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
            >
              Contact our team
            </Link>
            <Link
              href="/portal/register"
              className="rounded-lg border border-ink/15 px-6 py-3 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              Create a client account
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}
