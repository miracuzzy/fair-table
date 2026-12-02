"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AnimatedNumber } from "./AnimatedNumber";
import { SideTag } from "./SideMark";
import { usd } from "@/lib/format";

/** The payoff: your share counts up, a soft burst rings out, and the button turns into a receipt. */
export function ClaimMoment({
  side,
  stake,
  payout,
  onClaim,
  claimed: claimedProp,
  explorerHref,
}: {
  side: "yes" | "no";
  stake: number;
  payout: number;
  onClaim?: () => Promise<unknown> | unknown;
  claimed?: boolean;
  explorerHref?: string;
}) {
  const [claimedLocal, setClaimed] = useState(false);
  const [busy, setBusy] = useState(false);
  const claimed = claimedProp ?? claimedLocal;
  const gain = payout - stake;

  async function claim() {
    setBusy(true);
    try {
      const r = await onClaim?.();
      if (r !== null && r !== false) setClaimed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative overflow-hidden rounded-[28px] bg-ink p-6 text-white shadow-[var(--shadow-lift)]">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full"
        style={{ background: side === "yes" ? "radial-gradient(circle, rgba(124,108,255,0.55), transparent 65%)" : "radial-gradient(circle, rgba(255,176,80,0.5), transparent 65%)" }}
      />
      <div className="relative">
        <div className="flex items-center gap-2 text-sm text-white/80">
          You backed <SideTag side={side} /> with <span className="num font-semibold text-white">{usd(stake)}</span>
        </div>
        <p className="mt-5 text-sm font-medium text-white/80">{claimed ? "Sent to your wallet" : "Your share of the pot"}</p>
        <div className="relative mt-1 inline-block">
          <AnimatedNumber
            value={payout}
            from={claimed ? payout : stake}
            format={(n) => usd(n, true)}
            stiffness={70}
            damping={18}
            className="num display block text-6xl font-semibold leading-none tracking-[-0.04em]"
          />
          <span className="sr-only">{usd(payout, true)}</span>
          <AnimatePresence>
            {claimed && (
              <>
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    aria-hidden
                    className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 rounded-full border-2"
                    style={{ borderColor: i === 1 ? "#ffb050" : "#9d90ff", x: "-50%", y: "-50%" }}
                    initial={{ scale: 0.2, opacity: 0.9 }}
                    animate={{ scale: 3 + i, opacity: 0 }}
                    transition={{ duration: 1.1 + i * 0.25, ease: "easeOut", delay: i * 0.08 }}
                  />
                ))}
              </>
            )}
          </AnimatePresence>
        </div>
        <p className="num mt-2 text-sm text-white/80">
          {usd(stake)} back plus {usd(gain, true)} from the other side
        </p>

        <AnimatePresence mode="wait" initial={false}>
          {claimed ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 flex h-14 items-center justify-between rounded-2xl bg-white/10 px-4"
            >
              <span className="flex items-center gap-2 font-semibold">
                <svg aria-hidden width="20" height="20" viewBox="0 0 20 20">
                  <circle cx="10" cy="10" r="9" fill="#ffffff" />
                  <path d="M6 10.2l2.6 2.6L14 7.4" fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Claimed
              </span>
              {explorerHref && (
                <a href={explorerHref} target="_blank" rel="noreferrer" className="text-sm font-semibold text-white underline underline-offset-4">
                  View receipt
                </a>
              )}
            </motion.div>
          ) : (
            <motion.button
              key="claim"
              type="button"
              onClick={claim}
              disabled={busy}
              whileTap={{ scale: 0.97 }}
              className="mt-6 h-14 w-full rounded-2xl bg-white text-[16px] font-semibold text-ink transition-transform hover:-translate-y-0.5 disabled:opacity-80"
            >
              {busy ? "Claiming…" : `Claim ${usd(payout, true)}`}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
