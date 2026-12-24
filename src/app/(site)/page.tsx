import Link from "next/link";
import { Container, Eyebrow, Section, SectionTitle, NumberedCard } from "@/components/ui";
import { certifications, expertise, portals, services, site } from "@/lib/site";

const heroImg = "/hero-dubai.jpg";
const techImg = "/cold-storage.jpg";

export default function HomePage() {
  return (
    <>
      {/* ===== HERO ===== */}
      <section className="bg-charcoal text-white">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-2">
          <div className="flex flex-col justify-center px-6 py-14 sm:px-10 lg:px-16 lg:py-24">
            <span className="text-[0.7rem] font-bold uppercase tracking-[0.3em] text-white/60">
              United Arab Emirates
            </span>
            <span className="mt-5 block h-1 w-10 bg-brand" />
            <h1 className="mt-6 font-display text-[3.25rem] font-extrabold leading-[0.92] sm:text-6xl lg:text-7xl">
              HOPE
              <br />
              PHARMA
            </h1>
            <p className="mt-6 max-w-md text-lg text-white/75">
              Your strategic partner for regulatory affairs, pharmaceutical
              warehousing and third-party logistics in the UAE.
            </p>
            <ul className="mt-8 space-y-2 text-sm text-white/70">
              <li className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                Regulatory affairs
              </li>
              <li className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                Pharmaceutical warehousing
              </li>
              <li className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                Third-party logistics
              </li>
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
              >
                Start a conversation
              </Link>
              <Link
                href="/services"
                className="rounded-lg border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:border-white"
              >
                Explore our services
              </Link>
            </div>
          </div>

          <div className="relative min-h-[300px] lg:min-h-[620px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroImg}
              alt="Dubai skyline at dusk"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-charcoal/60 lg:via-charcoal/10 lg:to-transparent" />
          </div>
        </div>
        <div className="bg-brand">
          <div className="mx-auto max-w-7xl px-6 py-6 sm:px-10 lg:px-16">
            <p className="font-display text-lg font-bold sm:text-2xl">
              Building trust. Delivering excellence. Empowering growth.
            </p>
          </div>
        </div>
      </section>

      {/* ===== INTRO ===== */}
      <Section>
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Eyebrow>Introduction</Eyebrow>
            <SectionTitle>A partnership built on trust.</SectionTitle>
            <div className="mt-6 space-y-4 text-[1.02rem] leading-relaxed text-slatey">
              <p>
                Behind every successful business is a reliable partner who
                understands what it takes to move forward. At HOPE Pharma, we
                combine industry expertise, operational excellence and a
                commitment to lasting relationships.
              </p>
              <p>
                Our approach is designed to create value beyond individual
                services and help healthcare businesses move forward with
                confidence.
              </p>
            </div>
            <p className="mt-6 font-display text-lg font-bold text-brand">
              Let&apos;s build something great together.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            {expertise.map((e) => (
              <div
                key={e.id}
                className="rounded-xl border border-ink/5 bg-white p-6 shadow-card"
              >
                <span className="font-display text-sm font-bold text-brand">
                  {e.id}
                </span>
                <h3 className="mt-2 font-display text-lg font-bold">
                  {e.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slatey">
                  {e.text}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* ===== ABOUT PREVIEW ===== */}
      <Section className="bg-mist">
        <Container>
          <div className="max-w-2xl">
            <Eyebrow>About us</Eyebrow>
            <SectionTitle>Your strategic partner in the UAE.</SectionTitle>
            <p className="mt-6 text-[1.02rem] leading-relaxed text-slatey">
              {site.description} We develop practical, flexible solutions
              tailored to client requirements, with an emphasis on reliability,
              accuracy and operational efficiency.
            </p>
            <Link
              href="/about"
              className="mt-6 inline-flex text-sm font-semibold text-brand hover:text-brand-dark"
            >
              Learn more about HOPE Pharma →
            </Link>
          </div>
        </Container>
      </Section>

      {/* ===== SERVICES ===== */}
      <Section>
        <Container>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <Eyebrow>Our services</Eyebrow>
              <SectionTitle>From regulatory readiness to market reach.</SectionTitle>
            </div>
            <Link
              href="/services"
              className="text-sm font-semibold text-brand hover:text-brand-dark"
            >
              View all services →
            </Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {services.map((s) => (
              <div
                key={s.id}
                className="group flex gap-5 rounded-xl border border-ink/5 bg-white p-7 transition hover:border-brand/30 hover:shadow-card"
              >
                <span className="font-display text-2xl font-extrabold text-brand/30 transition group-hover:text-brand">
                  {s.id}
                </span>
                <div>
                  <h3 className="font-display text-xl font-bold">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-slatey">
                    {s.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* ===== STANDARDS / TRUST ===== */}
      <Section className="bg-mist">
        <Container>
          <div className="max-w-2xl">
            <Eyebrow>Built to standard</Eyebrow>
            <SectionTitle>Compliance you can rely on.</SectionTitle>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {certifications.map((c) => (
              <div
                key={c.title}
                className="rounded-xl border border-ink/5 bg-white p-6 shadow-card"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 3l7 3v5c0 4.4-3 8.3-7 9.5-4-1.2-7-5.1-7-9.5V6l7-3z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M9 12l2 2 4-4"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-ink">
                  {c.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slatey">
                  {c.text}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* ===== PORTALS ===== */}
      <Section className="bg-charcoal text-white">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-brand-light">
                Where we operate
              </p>
              <SectionTitle className="text-white">
                Registrations and approvals, coordinated end to end.
              </SectionTitle>
              <p className="mt-6 leading-relaxed text-white/70">
                We manage submissions and follow-ups across the UAE&apos;s key
                regulatory and customs bodies — so you always know exactly where
                each product stands.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {portals.map((p) => (
                <div
                  key={p.code}
                  className="rounded-xl border border-white/10 bg-white/[0.04] p-6"
                >
                  <span className="font-display text-2xl font-extrabold text-white">
                    {p.code}
                  </span>
                  <p className="mt-2 text-sm font-semibold text-white/90">
                    {p.name}
                  </p>
                  <p className="mt-1 text-sm text-white/55">{p.note}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* ===== TECHNOLOGY ===== */}
      <Section>
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div className="relative order-2 min-h-[320px] overflow-hidden rounded-2xl lg:order-1 lg:min-h-[460px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={techImg}
              alt="Environmental monitoring in pharmaceutical warehousing"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <div className="order-1 lg:order-2">
            <Eyebrow>Technology &amp; innovation</Eyebrow>
            <SectionTitle>Storage with confidence.</SectionTitle>
            <p className="mt-6 leading-relaxed text-slatey">
              Our pharmaceutical warehouses are supported by an integrated
              environmental monitoring system incorporating thermal mapping
              technology.
            </p>
            <div className="mt-8 space-y-4">
              <NumberedCard id="01" title="Temperature distribution">
                Assess temperature distribution across storage areas.
              </NumberedCard>
              <NumberedCard id="02" title="Critical control points">
                Identify critical points requiring attention.
              </NumberedCard>
              <NumberedCard id="03" title="Storage conditions">
                Support the maintenance of appropriate storage conditions.
              </NumberedCard>
            </div>
            <p className="mt-6 text-sm leading-relaxed text-slatey">
              Operating under the approval and regulatory supervision of the
              Emirates Drug Establishment (EDE), in accordance with applicable
              pharmaceutical warehousing requirements.
            </p>
          </div>
        </Container>
      </Section>

      {/* ===== LOCATION ===== */}
      <Section className="bg-mist">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <Eyebrow>Find us</Eyebrow>
              <SectionTitle className="mt-3">
                Visit our warehouse in Al Khawaneej
              </SectionTitle>
              <p className="mt-4 text-slatey">
                {site.contact.addressLines.join(", ")}
              </p>
              <dl className="mt-6 space-y-2 text-sm">
                <div className="flex gap-2">
                  <dt className="font-semibold text-ink">Email</dt>
                  <dd>
                    <a
                      href={`mailto:${site.contact.email}`}
                      className="text-brand transition hover:underline"
                    >
                      {site.contact.email}
                    </a>
                  </dd>
                </div>
                <div className="flex gap-2">
                  <dt className="font-semibold text-ink">Phone</dt>
                  <dd className="text-slatey">
                    {site.contact.phones.join("  ·  ")}
                  </dd>
                </div>
              </dl>
              <a
                href={site.contact.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand/90"
              >
                Get directions
              </a>
            </div>
            <div className="overflow-hidden rounded-2xl border border-ink/5 shadow-card">
              <iframe
                title="HOPE Pharma location on Google Maps"
                src={site.contact.mapEmbedUrl}
                className="h-[340px] w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </Container>
      </Section>

      {/* ===== CTA ===== */}
      <section className="bg-brand text-white">
        <Container className="flex flex-col items-start justify-between gap-8 py-16 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-3xl font-extrabold sm:text-4xl">
              Let&apos;s move forward together.
            </h2>
            <p className="mt-3 max-w-xl text-white/85">
              We welcome meaningful partnerships and new opportunities. Reach
              out to discover how HOPE Pharma can support your business.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="rounded-lg bg-white px-6 py-3 text-center text-sm font-semibold text-brand transition hover:bg-white/90"
            >
              Contact our team
            </Link>
            <Link
              href="/portal/login"
              className="rounded-lg border border-white/40 px-6 py-3 text-center text-sm font-semibold text-white transition hover:border-white"
            >
              Client Portal
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
