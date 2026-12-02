import Link from "next/link";

/** The mark: a table seen from above, a Yes seat and a No seat facing each other across it. */
export function Mark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="11" fill="var(--surface)" stroke="var(--ink)" strokeWidth="2" />
      <circle cx="16" cy="16" r="4" fill="var(--ink)" />
      <circle cx="4" cy="16" r="3.4" fill="var(--accent)" stroke="var(--bg)" strokeWidth="1.5" />
      <rect x="24.6" y="12.6" width="6.8" height="6.8" rx="1.8" fill="var(--no)" stroke="var(--bg)" strokeWidth="1.5" />
    </svg>
  );
}

export function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <Mark />
      <span className="display text-[1.3rem] font-bold leading-none tracking-[-0.04em] text-ink">
        fair<span className="text-accent">table</span>
        <span className="sr-only"> home</span>
      </span>
    </Link>
  );
}
