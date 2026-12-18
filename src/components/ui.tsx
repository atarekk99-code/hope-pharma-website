import Link from "next/link";
import type { ReactNode } from "react";

export function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-6xl px-6 ${className}`}>{children}</div>
  );
}

export function Section({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`py-16 sm:py-24 ${className}`}>
      {children}
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow mb-3">{children}</p>;
}

export function SectionTitle({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={`h-display text-3xl leading-tight sm:text-4xl md:text-[2.75rem] ${className}`}
    >
      {children}
    </h2>
  );
}

export function NumberedCard({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex gap-5 rounded-xl bg-mist p-6 transition hover:bg-brand-soft/60">
      <span className="font-display text-sm font-bold text-brand">{id}</span>
      <div>
        <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
        {children ? (
          <p className="mt-1.5 text-[0.95rem] leading-relaxed text-slatey">
            {children}
          </p>
        ) : null}
      </div>
    </div>
  );
}

type ButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "outline" | "ghost";
  className?: string;
};

export function Button({
  href,
  children,
  variant = "primary",
  className = "",
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40";
  const styles = {
    primary: "bg-brand text-white hover:bg-brand-dark shadow-sm",
    outline:
      "border border-ink/15 text-ink hover:border-brand hover:text-brand",
    ghost: "text-brand hover:text-brand-dark",
  }[variant];

  return (
    <Link href={href} className={`${base} ${styles} ${className}`}>
      {children}
    </Link>
  );
}

export function PageHero({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <section className="bg-charcoal text-white">
      <Container className="py-16 sm:py-20">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-brand-light">
          {eyebrow}
        </p>
        <h1 className="h-display max-w-3xl text-4xl font-extrabold leading-tight text-white sm:text-5xl">
          {title}
        </h1>
        {intro ? (
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/70">
            {intro}
          </p>
        ) : null}
      </Container>
    </section>
  );
}
