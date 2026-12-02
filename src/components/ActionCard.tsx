/** A calm card for "what happens next" moments, with optional actions. */
export function ActionCard({
  title,
  children,
  actions,
  tone = "plain",
}: {
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  tone?: "plain" | "accent";
}) {
  return (
    <div className={`rounded-[28px] p-6 ring-1 ${tone === "accent" ? "bg-accent-soft ring-accent/20" : "bg-surface shadow-[var(--shadow-soft)] ring-line"}`}>
      <h2 className="display text-2xl font-semibold text-ink">{title}</h2>
      {children && <div className="mt-2 leading-relaxed text-muted">{children}</div>}
      {actions && <div className="mt-5 flex flex-col gap-2">{actions}</div>}
    </div>
  );
}

export function PrimaryButton({ children, className = "", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...p}
      className={`h-13 w-full rounded-2xl bg-accent py-3.5 text-[15px] font-semibold text-accent-ink shadow-[0_10px_24px_-10px_rgba(75,58,232,0.7)] transition-transform enabled:hover:-translate-y-0.5 disabled:opacity-80 ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ children, className = "", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...p}
      className={`h-13 w-full rounded-2xl bg-surface py-3.5 text-[15px] font-semibold text-ink ring-1 ring-line-strong transition-transform enabled:hover:-translate-y-0.5 disabled:opacity-80 ${className}`}
    >
      {children}
    </button>
  );
}
