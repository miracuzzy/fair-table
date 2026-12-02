"use client";

/** Placeholder wallet pill; wired to the burner and wallet adapter in the next stage. */
export function WalletButton() {
  return (
    <button
      type="button"
      className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong bg-surface px-4 text-sm font-semibold text-text transition-colors hover:border-accent/60"
    >
      <span aria-hidden className="h-2 w-2 rounded-full bg-accent" />
      <span className="num">$1,000.00</span>
    </button>
  );
}
