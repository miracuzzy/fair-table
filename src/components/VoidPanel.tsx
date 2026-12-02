"use client";
import { useState } from "react";
import { SideTag } from "./SideMark";
import { usd } from "@/lib/format";

/** Called off: calm, clear, and nobody loses anything. */
export function VoidPanel({
  reason,
  stake,
  side,
  onRefund,
  refunded: refundedProp,
  explorerHref,
}: {
  reason: string;
  stake?: number;
  side?: "yes" | "no";
  onRefund?: () => Promise<unknown> | unknown;
  refunded?: boolean;
  explorerHref?: string;
}) {
  const [local, setLocal] = useState(false);
  const [busy, setBusy] = useState(false);
  const refunded = refundedProp ?? local;
  return (
    <div className="rounded-[28px] bg-surface p-6 shadow-[var(--shadow-soft)] ring-1 ring-line">
      <div className="flex items-center gap-3">
        <span aria-hidden className="grid h-11 w-11 place-items-center rounded-full bg-sunk text-ink">
          <svg width="20" height="20" viewBox="0 0 20 20">
            <path d="M4 10a6 6 0 1 0 2-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M3.5 3.5v3h3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h2 className="display text-2xl font-semibold text-ink">Called off</h2>
      </div>
      <p className="mt-3 leading-relaxed text-muted">{reason} Every stake goes back to the person who put it in. Nobody wins, nobody loses.</p>
      {stake !== undefined && side && (
        <div className="mt-5 rounded-2xl bg-sunk p-4">
          <div className="flex items-center justify-between text-sm text-muted">
            <span className="flex items-center gap-2">
              Your seat <SideTag side={side} />
            </span>
            <span>{refunded ? "Returned" : "Ready to return"}</span>
          </div>
          <p className="num display mt-2 text-4xl font-semibold text-ink">{usd(stake, true)}</p>
        </div>
      )}
      {stake !== undefined && (
        refunded ? (
          <div className="mt-5 flex h-13 items-center justify-between rounded-2xl bg-sunk px-4 py-3.5 text-sm font-semibold text-ink">
            <span>Your stake is back in your wallet</span>
            {explorerHref && (
              <a className="text-accent underline underline-offset-4" href={explorerHref} target="_blank" rel="noreferrer">
                View receipt
              </a>
            )}
          </div>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                const r = await onRefund?.();
                if (r !== null && r !== false) setLocal(true);
              } finally {
                setBusy(false);
              }
            }}
            className="mt-5 h-13 w-full rounded-2xl bg-ink py-3.5 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5"
          >
            {busy ? "Returning…" : `Get my ${usd(stake)} back`}
          </button>
        )
      )}
    </div>
  );
}
