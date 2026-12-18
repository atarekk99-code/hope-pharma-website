import Link from "next/link";
import {
  Container,
  PageHero,
  Section,
  SectionTitle,
  Eyebrow,
  NumberedCard,
} from "@/components/ui";
import { expertise, site } from "@/lib/site";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title="Your strategic partner in the UAE."
        intro="HOPE Pharma supports healthcare businesses through integrated warehousing, regulatory support and third-party logistics (3PL)."
      />

      <Section>
        <Container className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-5 text-[1.05rem] leading-relaxed text-slatey">
            <p className="font-semibold text-ink">{site.description}</p>
            <p>
              We understand that each business has distinct operational
              priorities, challenges and growth ambitions. We develop practical,
              flexible solutions tailored to client requirements, with an
              emphasis on reliability, accuracy and operational efficiency.
            </p>
            <p>
              Through responsible operations and long-term relationships, we aim
              to simplify complexity, strengthen business operations and support
              sustainable growth in an evolving pharmaceutical market.
            </p>
          </div>
          <div className="space-y-4">
            {expertise.map((e) => (
              <NumberedCard key={e.id} id={e.id} title={e.title}>
                {e.text}
              </NumberedCard>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="bg-mist">
        <Container>
          <div className="max-w-2xl">
            <Eyebrow>Purpose</Eyebrow>
            <SectionTitle>Vision &amp; mission</SectionTitle>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-r-xl border-l-4 border-brand bg-white p-8 shadow-card">
              <h3 className="font-display text-2xl font-extrabold text-brand">
                Our vision
              </h3>
              <p className="mt-4 leading-relaxed text-slatey">
                To become a trusted and recognized partner for pharmaceutical
                and healthcare businesses seeking reliable warehousing,
                regulatory and supply chain solutions.
              </p>
            </div>
            <div className="rounded-r-xl border-l-4 border-brand bg-white p-8 shadow-card">
              <h3 className="font-display text-2xl font-extrabold text-brand">
                Our mission
              </h3>
              <p className="mt-4 leading-relaxed text-slatey">
                To simplify pharmaceutical business operations through
                integrated, dependable and client-focused services that support
                compliance, operational efficiency and sustainable growth.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <Eyebrow>Our standards</Eyebrow>
              <SectionTitle>Built on compliance and care.</SectionTitle>
              <p className="mt-5 leading-relaxed text-slatey">
                Our warehouses operate under the approval and regulatory
                supervision of the Emirates Drug Establishment (EDE), in
                accordance with applicable pharmaceutical warehousing
                requirements — supported by integrated environmental monitoring
                and thermal mapping.
              </p>
            </div>
            <Link
              href="/services"
              className="rounded-lg bg-brand px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-brand-dark"
            >
              See our services
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}
