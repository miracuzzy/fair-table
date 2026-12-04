"use client";
import { useState } from "react";
import { useFairWallet } from "./providers/FairWallet";
import { explorerTx } from "@/lib/config";

/** One tap from an empty play wallet to ready: play money plus a little devnet SOL for fees. */
export function FundCta({ compact = false }: { compact?: boolean }) {
  const w = useFairWallet();
  const [msg, setMsg] = useState<{ text: string; ok: boolean; sig?: string } | null>(null);
  return (
    <div className={compact ? "" : "mt-5"}>
      <button
        type="button"
        disabled={w.funding || !w.publicKey}
        onClick={async () => {
          setMsg(null);
          const r = await w.fund();
          setMsg({ text: r.message, ok: r.ok, sig: r.sig });
        }}
        className="h-14 w-full rounded-2xl bg-accent text-[16px] font-semibold text-accent-ink shadow-[0_10px_24px_-10px_rgba(75,58,232,0.7)] transition-transform hover:-translate-y-0.5 disabled:opacity-80"
      >
        {w.funding ? "Adding play money and fees…" : "Get play money + fee SOL"}
      </button>
      <p className="mt-2 text-center text-xs text-muted">Free, one tap: $1,000 in play money and a little devnet SOL for fees.</p>
      {msg && (
        <p role="status" className={`mt-3 rounded-xl px-3 py-2 text-sm ${msg.ok ? "bg-accent-soft text-accent-deep" : "bg-no-soft text-no-ink"}`}>
          {msg.text}{" "}
          {msg.sig && (
            <a href={explorerTx(msg.sig)} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-2">
              View receipt
            </a>
          )}
        </p>
      )}
    </div>
  );
}
