import Link from "next/link";
import {
  Container,
  PageHero,
  Section,
  SectionTitle,
  Eyebrow,
} from "@/components/ui";
import { portals, services } from "@/lib/site";

export const metadata = { title: "Services" };

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Our services"
        title="From regulatory readiness to market reach."
        intro="Integrated logistics, regulatory support and professional consultancy to help healthcare businesses navigate UAE market requirements."
      />

      <Section>
        <Container>
          <div className="grid gap-6">
            {services.map((s, i) => (
              <div
                key={s.id}
                className="grid gap-6 rounded-2xl border border-ink/5 p-8 md:grid-cols-[auto_1fr] md:p-10"
              >
                <div className="flex items-start gap-4">
                  <span className="font-display text-3xl font-extrabold text-brand">
                    {s.id}
                  </span>
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold">{s.title}</h2>
                  <p className="mt-2 font-medium text-ink/80">{s.summary}</p>
                  <p className="mt-3 leading-relaxed text-slatey">{s.detail}</p>
                  {i === 0 ? (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {portals.map((p) => (
                        <span
                          key={p.code}
                          className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-dark"
                        >
                          {p.code}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="bg-charcoal text-white">
        <Container>
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-brand-light">
              How we work
            </p>
            <SectionTitle className="text-white">
              A clear, transparent process.
            </SectionTitle>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {[
              {
                n: "01",
                t: "Consultation",
                d: "We understand your product, target market and requirements.",
              },
              {
                n: "02",
                t: "Dossier & submission",
                d: "We prepare and submit to the relevant UAE authorities.",
              },
              {
                n: "03",
                t: "Tracking & follow-up",
                d: "You follow every stage in the client portal — no chasing updates.",
              },
              {
                n: "04",
                t: "Approval & support",
                d: "We support clearance, storage and ongoing coordination.",
              },
            ].map((step) => (
              <div
                key={step.n}
                className="rounded-xl border border-white/10 bg-white/[0.04] p-6"
              >
                <span className="font-display text-sm font-bold text-brand-light">
                  {step.n}
                </span>
                <h3 className="mt-2 font-display text-lg font-bold text-white">
                  {step.t}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">
                  {step.d}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-mist p-8 md:flex-row md:items-center md:p-10">
            <div>
              <Eyebrow>Ready when you are</Eyebrow>
              <SectionTitle className="text-2xl sm:text-3xl">
                Let&apos;s discuss your requirements.
              </SectionTitle>
            </div>
            <Link
              href="/contact"
              className="rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
            >
              Get in touch
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}
