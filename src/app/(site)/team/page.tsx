import Link from "next/link";
import { Container, PageHero, Section, SectionTitle } from "@/components/ui";
import { team } from "@/lib/site";

export const metadata = { title: "Team" };

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("");
}

export default function TeamPage() {
  return (
    <>
      <PageHero
        eyebrow="Our people"
        title="Meet the team."
        intro="A multidisciplinary team across regulatory affairs, finance, business development, logistics and pharmacovigilance — working together to move your products forward."
      />

      <Section>
        <Container>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((m) => (
              <div
                key={m.name}
                className="flex items-center gap-4 rounded-xl border border-ink/5 bg-white p-6 shadow-card"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-soft font-display text-lg font-extrabold text-brand">
                  {initials(m.name)}
                </div>
                <div>
                  <h3 className="font-display text-base font-bold">{m.name}</h3>
                  <p className="text-sm text-slatey">{m.role}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="bg-mist">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <SectionTitle className="text-2xl sm:text-3xl">
                A dedicated point of contact for every client.
              </SectionTitle>
              <p className="mt-4 leading-relaxed text-slatey">
                Every project is assigned a responsible team member, so you
                always know who is handling your registration and logistics.
              </p>
            </div>
            <Link
              href="/contact"
              className="rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
            >
              Contact the team
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}
