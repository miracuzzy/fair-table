"use client";

/** Placeholder until wallets are wired in: shows the shape of the balance pill. */
export function WalletButton() {
  return (
    <button
      type="button"
      className="inline-flex h-10 items-center gap-2 rounded-full bg-ink pl-1.5 pr-4 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition-transform hover:-translate-y-0.5"
    >
      <span aria-hidden className="grid h-7 w-7 place-items-center rounded-full bg-white/15">
        <svg width="14" height="14" viewBox="0 0 16 16">
          <rect x="1.5" y="3.5" width="13" height="10" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10.5 8.5h1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
      <span className="num">$1,000.00</span>
      <span className="sr-only">wallet balance</span>
    </button>
  );
}
