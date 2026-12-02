"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RoundTable } from "./RoundTable";
import { TugOfWar } from "./TugOfWar";
import { SideMark } from "./SideMark";
import type { TableSummary } from "./TableCard";
import { usd } from "@/lib/format";

const MOVES: { side: "yes" | "no"; amount: number }[] = [
  { side: "yes", amount: 25 },
  { side: "no", amount: 40 },
  { side: "yes", amount: 10 },
  { side: "no", amount: 15 },
];

/** The hero: a live-feeling table where seats keep arriving and the rope keeps moving. */
export function HeroTable({ t }: { t: TableSummary }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setStep((s) => (s + 1) % (MOVES.length + 1)), 2600);
    return () => clearInterval(id);
  }, []);
  const applied = MOVES.slice(0, step);
  const yes = t.yes + applied.filter((m) => m.side === "yes").reduce((a, m) => a + m.amount, 0);
  const no = t.no + applied.filter((m) => m.side === "no").reduce((a, m) => a + m.amount, 0);
  const last = step > 0 ? MOVES[step - 1] : null;

  return (
    <div className="relative">
      <div className="relative mx-auto max-w-[460px] rounded-[36px] bg-surface/70 p-5 shadow-[var(--shadow-lift)] ring-1 ring-line backdrop-blur sm:p-7">
        <p className="display text-lg font-semibold leading-snug text-ink">{t.question}</p>
        <div className="mt-3">
          <RoundTable pot={yes + no} seats={t.seats} size={360} />
        </div>
        <div className="mt-4">
          <TugOfWar yes={yes} no={no} size="sm" />
        </div>
      </div>
      <div aria-hidden className="pointer-events-none absolute -left-2 top-16 hidden h-12 sm:block lg:-left-8">
        <AnimatePresence mode="wait">
          {last && (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
              className="flex items-center gap-2 rounded-2xl bg-surface px-3.5 py-2.5 text-sm font-semibold text-ink shadow-[var(--shadow-lift)] ring-1 ring-line"
            >
              <SideMark side={last.side} size={10} />
              <span className="num">+{usd(last.amount)} on {last.side === "yes" ? "Yes" : "No"}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div aria-hidden className="drift pointer-events-none absolute -right-2 bottom-24 hidden rounded-2xl bg-ink px-3.5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-lift)] sm:block lg:-right-6">
        Refunded if nobody calls it
      </div>
    </div>
  );
}
