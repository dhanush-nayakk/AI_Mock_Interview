import Link from "next/link";

/** A tiny index card: red header rule over two blue lines. */
export function CardGlyph({ className = "" }) {
  return (
    <svg
      viewBox="0 0 28 20"
      aria-hidden="true"
      className={className}
      width="28"
      height="20"
    >
      <rect x="0.5" y="0.5" width="27" height="19" rx="1.5" fill="#fff" stroke="#1b2640" />
      <line x1="1" y1="6" x2="27" y2="6" stroke="#c73a3a" strokeWidth="1.5" />
      <line x1="1" y1="11" x2="27" y2="11" stroke="#b9cde6" />
      <line x1="1" y1="15.5" x2="27" y2="15.5" stroke="#b9cde6" />
    </svg>
  );
}

export function Wordmark({ href = "/dashboard" }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 rounded-sm text-ink"
      aria-label="Interview Mocker, go to your interviews"
    >
      <CardGlyph />
      <span className="font-display text-[1.35rem] font-semibold leading-none tracking-tight">
        Interview Mocker
      </span>
    </Link>
  );
}

export function PageHeading({ title, children, back }) {
  return (
    <header className="pt-10 pb-8 md:pt-14 md:pb-10">
      {back}
      <h1 className="font-display text-[2.5rem] leading-[1.05] font-semibold tracking-tight md:text-[3.25rem]">
        {title}
      </h1>
      {children && (
        <div className="mt-3 max-w-[60ch] text-[1.05rem] leading-relaxed text-graphite">
          {children}
        </div>
      )}
    </header>
  );
}

export function BackLink({ href, children }) {
  return (
    <Link
      href={href}
      className="mb-5 inline-flex items-center gap-1.5 rounded-sm text-sm text-graphite underline-offset-4 hover:text-ink hover:underline"
    >
      <span aria-hidden="true">‹</span>
      {children}
    </Link>
  );
}
