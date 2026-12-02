"use client";
import { useNetwork } from "./providers/Network";
import { Mark } from "./Brand";

export function Footer() {
  const { net } = useNetwork();
  return (
    <footer className="mx-auto mt-24 w-full max-w-6xl px-5 pb-10 sm:px-8">
      <div className="flex flex-col gap-4 border-t border-line-strong pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Mark size={22} />
          {net === "mainnet" ? (
            <p>
              <span className="font-semibold text-ink">Real USDC on Solana mainnet.</span> Unaudited program, small limits, one person makes each call. For adults 18+.
            </p>
          ) : (
            <p>
              <span className="font-semibold text-ink">Play money only.</span> Runs on Solana devnet, so nothing here has real value. For adults 18+.
            </p>
          )}
        </div>
        <p>Open source, MIT licensed.</p>
      </div>
    </footer>
  );
}
