"use client";
import { useId, useState } from "react";

const POINTS = [
  { k: "money", t: "This uses real money.", d: "Stakes and trades are in real USDC on Solana mainnet. Network fees are paid in real SOL." },
  { k: "audit", t: "The program is unaudited.", d: "Tables run on an open-source program that has not had a security audit. A bug could mean lost funds." },
  { k: "resolver", t: "One named person decides the winner.", d: "The person making the call picks Yes or No. Nothing checks their answer, so only join tables run by someone you trust." },
  { k: "lose", t: "You can lose your stake.", d: "If your side loses, your stake goes to the other side. Only put in what you are fine losing." },
  { k: "age", t: "You are 18 or older.", d: "Real-money tables are for adults only." },
  { k: "rules", t: "You have checked your local rules.", d: "Make sure taking part is allowed where you are." },
];

/** The plain-English warning a visitor must accept before any real-money action. */
export function MainnetWarning({ onAccept, onCancel, caps }: { onAccept: () => void; onCancel?: () => void; caps?: { maxStake: number; maxPot: number } }) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const base = useId();
  const all = POINTS.every((p) => checked[p.k]);
  return (
    <section aria-labelledby="mainnet-warning-title" className="rounded-[28px] bg-surface p-6 shadow-[var(--shadow-lift)] ring-1 ring-line sm:p-8">
      <span className="inline-flex items-center gap-2 rounded-full bg-no-soft px-3 py-1 text-xs font-semibold text-no-ink">
        <span aria-hidden className="h-2 w-2 rounded-sm bg-no" />
        Real USDC mode
      </span>
      <h2 id="mainnet-warning-title" className="display mt-4 text-3xl font-semibold leading-tight text-ink">
        Before you use real money
      </h2>
      <p className="mt-2 text-muted">
        Please read each point and tick it to continue.
        {caps ? ` Real-money tables are kept small: up to $${caps.maxStake} per seat and $${caps.maxPot} per table.` : ""}
      </p>
      <ul className="mt-6 space-y-3">
        {POINTS.map((p) => (
          <li key={p.k}>
            <label htmlFor={`${base}-${p.k}`} className="flex cursor-pointer gap-3 rounded-2xl bg-sunk p-4">
              <input
                id={`${base}-${p.k}`}
                type="checkbox"
                checked={!!checked[p.k]}
                onChange={(e) => setChecked((c) => ({ ...c, [p.k]: e.target.checked }))}
                className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent)]"
              />
              <span>
                <span className="block font-semibold text-ink">{p.t}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-muted">{p.d}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
        <button
          type="button"
          disabled={!all}
          onClick={onAccept}
          className="h-13 flex-1 rounded-2xl bg-ink py-3.5 text-[15px] font-semibold text-white transition-transform enabled:hover:-translate-y-0.5 disabled:bg-faint disabled:cursor-not-allowed"
        >
          I understand, continue
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="h-13 flex-1 rounded-2xl bg-surface py-3.5 text-[15px] font-semibold text-ink ring-1 ring-line-strong">
            Not now
          </button>
        )}
      </div>
    </section>
  );
}
