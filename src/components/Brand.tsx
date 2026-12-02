import Link from "next/link";

export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="13.5" fill="none" stroke="var(--text)" strokeWidth="1.6" />
      <path d="M16 4.5v23" stroke="var(--text)" strokeWidth="1.2" opacity="0.5" />
      <circle cx="16" cy="16" r="4.2" fill="var(--accent)" />
      <circle cx="5.2" cy="16" r="1.6" fill="var(--accent)" />
      <circle cx="26.8" cy="16" r="1.6" fill="var(--bone)" />
    </svg>
  );
}

export function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Fair Table home">
      <Mark />
      <span className="display text-[1.35rem] leading-none text-text">
        Fair <em className="italic" style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>Table</em>
      </span>
    </Link>
  );
}
