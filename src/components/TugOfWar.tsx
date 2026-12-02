"use client";
import { motion } from "motion/react";
import { AnimatedNumber } from "./AnimatedNumber";
import { SideMark } from "./SideMark";
import { usd } from "@/lib/format";

/**
 * Yes and No pull against each other. The knot sits where the money balances,
 * so the side with more behind it drags the knot toward itself.
 */
export function TugOfWar({
  yes,
  no,
  size = "lg",
  winner = null,
  voided = false,
  priceYes,
}: {
  yes: number;
  no: number;
  size?: "sm" | "lg";
  winner?: "yes" | "no" | null;
  voided?: boolean;
  /** Once trading starts, the market price leads the rope instead of the stakes. */
  priceYes?: number;
}) {
  const total = yes + no;
  const p = priceYes !== undefined ? Math.min(0.99, Math.max(0.01, priceYes)) : total > 0 ? yes / total : 0.5;
  const lg = size === "lg";
  const sideCls = (s: "yes" | "no") => {
    if (voided) return "text-muted";
    if (winner && winner !== s) return "text-muted line-through decoration-2";
    return s === "yes" ? "text-accent" : "text-no-ink";
  };
  const spring = { type: "spring" as const, stiffness: 120, damping: 14, mass: 0.8 };

  return (
    <div className="w-full">
      <p className="sr-only">
        Yes {Math.round(p * 100)} percent with {usd(yes)}. No {Math.round((1 - p) * 100)} percent with {usd(no)}.
        {winner ? ` ${winner === "yes" ? "Yes" : "No"} won.` : ""}
      </p>
      <div aria-hidden className="flex items-end justify-between gap-4">
        <div>
          <span className={`flex items-center gap-1.5 font-semibold ${lg ? "text-sm" : "text-xs"} text-accent-deep`}>
            <SideMark side="yes" size={lg ? 10 : 8} />
            Yes
          </span>
          <AnimatedNumber
            value={p * 100}
            format={(n) => `${Math.round(n)}%`}
            className={`num display block font-semibold leading-[0.95] ${lg ? "mt-1 text-6xl sm:text-7xl" : "mt-0.5 text-4xl"} ${sideCls("yes")}`}
          />
        </div>
        <div className="text-right">
          <span className={`flex items-center justify-end gap-1.5 font-semibold ${lg ? "text-sm" : "text-xs"} text-no-ink`}>
            No
            <SideMark side="no" size={lg ? 10 : 8} />
          </span>
          <AnimatedNumber
            value={(1 - p) * 100}
            format={(n) => `${Math.round(n)}%`}
            className={`num display block font-semibold leading-[0.95] ${lg ? "mt-1 text-6xl sm:text-7xl" : "mt-0.5 text-4xl"} ${sideCls("no")}`}
          />
        </div>
      </div>

      {/* the rope */}
      <div aria-hidden className={`relative ${lg ? "mt-5 h-4" : "mt-3 h-3"}`}>
        <div className={`absolute inset-0 overflow-hidden rounded-full ${voided ? "bg-sunk" : "bg-no-soft"} ring-1 ring-inset ring-line-strong`}>
          {!voided && (
            <>
              <motion.div
                className="absolute inset-y-0 left-0 bg-accent"
                initial={false}
                animate={{ width: `${p * 100}%` }}
                transition={spring}
                style={{ opacity: winner === "no" ? 0.35 : 1 }}
              />
              <motion.div
                className="hatch-no absolute inset-y-0 right-0"
                initial={false}
                animate={{ width: `${(1 - p) * 100}%` }}
                transition={spring}
                style={{ opacity: winner === "yes" ? 0.35 : 1 }}
              />
            </>
          )}
        </div>
        {!voided && (
          <motion.div
            className="absolute top-1/2"
            initial={false}
            animate={{ left: `${p * 100}%` }}
            transition={spring}
            style={{ x: "-50%", y: "-50%" }}
          >
            <span
              className={`block rounded-full border-[3px] border-surface bg-ink shadow-[0_4px_10px_rgba(22,20,43,0.3)] ${lg ? "h-7 w-7" : "h-5 w-5"}`}
            />
          </motion.div>
        )}
      </div>
      <div aria-hidden className={`num flex justify-between font-medium text-muted ${lg ? "mt-3 text-sm" : "mt-2 text-xs"}`}>
        <span>{usd(yes)} on Yes</span>
        <span>{usd(no)} on No</span>
      </div>
    </div>
  );
}
