import Link from "next/link";

type Variant = "dark" | "light";

/**
 * dark  -> for light backgrounds (full colour lockup)
 * light -> for dark backgrounds (mark + white wordmark)
 */
export function Logo({
  variant = "dark",
  className = "",
}: {
  variant?: Variant;
  className?: string;
}) {
  if (variant === "light") {
    return (
      <span className={`inline-flex items-center gap-2.5 ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hope-pharma-mark.png"
          alt=""
          width={36}
          height={36}
          className="h-9 w-9 shrink-0"
        />
        <span className="leading-none">
          <span className="block font-display text-[1.28rem] font-extrabold tracking-tight text-white">
            HOPE
          </span>
          <span className="mt-0.5 block text-[0.56rem] font-semibold tracking-[0.42em] text-white">
            PHARMA
          </span>
        </span>
      </span>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/hope-pharma-logo.png"
      alt="HOPE Pharma"
      width={140}
      height={64}
      className={`h-11 w-auto ${className}`}
    />
  );
}

export function LogoLink({
  variant = "dark",
  className = "",
}: {
  variant?: Variant;
  className?: string;
}) {
  return (
    <Link href="/" aria-label="HOPE Pharma home" className={className}>
      <Logo variant={variant} />
    </Link>
  );
}
