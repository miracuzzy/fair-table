/** Yes is always a circle, No is always a rounded square, so sides never rely on color alone. */
export function SideMark({ side, size = 10, className = "" }: { side: "yes" | "no"; size?: number; className?: string }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 10 10" className={`shrink-0 ${className}`}>
      {side === "yes" ? (
        <circle cx="5" cy="5" r="4.5" fill="var(--accent)" />
      ) : (
        <rect x="0.5" y="0.5" width="9" height="9" rx="2.2" fill="var(--no)" stroke="var(--no-ink)" strokeWidth="1" />
      )}
    </svg>
  );
}

export function SideTag({ side, className = "" }: { side: "yes" | "no"; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        side === "yes" ? "bg-accent-soft text-accent-deep" : "bg-no-soft text-no-ink"
      } ${className}`}
    >
      <SideMark side={side} size={8} />
      {side === "yes" ? "Yes" : "No"}
    </span>
  );
}
