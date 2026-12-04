"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { AnimatedNumber } from "./AnimatedNumber";
import { SideMark } from "./SideMark";
import { usd } from "@/lib/format";

const AMOUNTS = [5, 10, 25, 50];

/** Pick a side, pick an amount, see what you'd get. */
export function StakePanel({
  yes,
  no,
  onStake,
  busy = false,
  note = "If nobody makes the call, every stake is refunded.",
  title = "Take a seat",
  amounts = AMOUNTS,
  capNote,
  blocked,
  cta,
}: {
  yes: number;
  no: number;
  onStake?: (side: "yes" | "no", amount: number) => void;
  busy?: boolean;
  note?: string;
  title?: string;
  amounts?: number[];
  capNote?: string;
  /** When set, staking is switched off and this short reason shows on the button. */
  blocked?: string;
  /** Replaces the stake button, e.g. with a one-tap funding step for an empty wallet. */
  cta?: React.ReactNode;
}) {
  const [side, setSide] = useState<"yes" | "no">("yes");
  const [picked, setAmount] = useState(10);
  const amount = amounts.includes(picked) ? picked : amounts[Math.min(1, amounts.length - 1)];
  const mine = side === "yes" ? yes : no;
  const payout = ((yes + no + amount) * amount) / (mine + amount);
  return (
    <div className="rounded-[28px] bg-surface p-6 shadow-[var(--shadow-lift)] ring-1 ring-line">
      <h2 className="display text-2xl font-semibold text-ink">{title}</h2>
      <p className="mt-1 text-sm text-muted">Pick your side and how much to put behind it.</p>
      <div role="radiogroup" aria-label="Your side" className="relative mt-5 grid grid-cols-2 gap-1 rounded-2xl bg-sunk p-1">
        {(["yes", "no"] as const).map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={side === s}
            onClick={() => setSide(s)}
            className={`relative z-10 flex h-12 items-center justify-center gap-2 rounded-xl text-[15px] font-semibold transition-colors ${
              side === s ? (s === "yes" ? "text-accent-ink" : "text-ink") : "text-muted hover:text-ink"
            }`}
          >
            {side === s && (
              <motion.span
                layoutId="side-pill"
                className={`absolute inset-0 -z-10 rounded-xl ${s === "yes" ? "bg-accent" : "bg-no-soft ring-2 ring-inset ring-no"}`}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              />
            )}
            {s === "yes" ? (
              <svg aria-hidden width="12" height="12" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4.5" fill={side === s ? "#fff" : "var(--accent)"} /></svg>
            ) : (
              <SideMark side="no" size={12} />
            )}
            {s === "yes" ? "Yes" : "No"}
          </button>
        ))}
      </div>
      <fieldset className="mt-4">
        <legend className="sr-only">Amount</legend>
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${amounts.length}, minmax(0, 1fr))` }}>
          {amounts.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAmount(a)}
              aria-pressed={amount === a}
              className={`num h-11 rounded-xl text-sm font-semibold transition-all ${
                amount === a ? "bg-ink text-white shadow-[var(--shadow-soft)]" : "bg-surface text-ink ring-1 ring-line-strong hover:ring-ink/40"
              }`}
            >
              {usd(a)}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="mt-5 flex items-end justify-between gap-3 rounded-2xl bg-sunk px-4 py-3.5">
        <span className="pb-1 text-sm text-muted">If {side === "yes" ? "Yes" : "No"} wins, you get about</span>
        <span className="text-right">
          <AnimatedNumber value={payout} format={(n) => usd(n, true)} className="num display block text-3xl font-semibold text-ink" />
          <span className="sr-only">{usd(payout, true)}</span>
        </span>
      </div>
      {cta ?? (
      <button
        type="button"
        disabled={busy || !!blocked}
        onClick={() => onStake?.(side, amount)}
        className={`mt-5 h-14 w-full rounded-2xl text-[16px] font-semibold transition-transform ${
          blocked ? "cursor-not-allowed bg-sunk text-muted ring-1 ring-line-strong" : "bg-accent text-accent-ink shadow-[0_10px_24px_-10px_rgba(75,58,232,0.7)] hover:-translate-y-0.5 disabled:opacity-80"
        }`}
      >
        {blocked ?? (busy ? "Taking your seat…" : `Back ${side === "yes" ? "Yes" : "No"} with ${usd(amount)}`)}
      </button>
      )}
      {capNote && <p className="mt-3 rounded-xl bg-no-soft px-3 py-2 text-center text-xs font-medium text-no-ink">{capNote}</p>}
      <p className="mt-3 text-center text-xs text-muted">{note}</p>
    </div>
  );
}
