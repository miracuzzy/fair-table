"use client";
import { motion } from "motion/react";
import { AnimatedNumber } from "./AnimatedNumber";
import { usd } from "@/lib/format";

/**
 * Yes and No pull against each other. The knot sits where the money balances;
 * the side with more behind it drags the knot toward itself.
 */
export function TugOfWar({
  yes,
  no,
  size = "lg",
  winner = null,
}: {
  yes: number;
  no: number;
  size?: "sm" | "lg";
  winner?: "yes" | "no" | null;
}) {
  const total = yes + no;
  const share = total > 0 ? yes / total : 0.5;
  const yesPct = share * 100;
  const big = size === "lg";
  const spring = { type: "spring" as const, stiffness: 70, damping: 16, mass: 1 };
  const label = `Yes ${Math.round(yesPct)} percent, No ${Math.round(100 - yesPct)} percent`;

  return (
    <div role="img" aria-label={label} className="w-full">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className={`font-medium uppercase tracking-[0.16em] ${winner === "no" ? "text-muted" : "text-accent"} ${big ? "text-xs" : "text-[10px]"}`}>Yes</div>
          <AnimatedNumber
            value={yesPct}
            format={(n) => `${Math.round(n)}%`}
            className={`display num block leading-[0.9] ${winner === "no" ? "text-muted line-through decoration-1" : "text-accent"} ${big ? "text-6xl sm:text-7xl" : "text-3xl"}`}
          />
          {big && <div className="num mt-1 text-sm text-muted">{usd(yes)} behind it</div>}
        </div>
        <div className="text-right">
          <div className={`font-medium uppercase tracking-[0.16em] ${winner === "yes" ? "text-muted" : "text-bone"} ${big ? "text-xs" : "text-[10px]"}`}>No</div>
          <AnimatedNumber
            value={100 - yesPct}
            format={(n) => `${Math.round(n)}%`}
            className={`display num block leading-[0.9] ${winner === "yes" ? "text-muted line-through decoration-1" : "text-bone"} ${big ? "text-6xl sm:text-7xl" : "text-3xl"}`}
          />
          {big && <div className="num mt-1 text-sm text-muted">{usd(no)} behind it</div>}
        </div>
      </div>

      <div className={`relative ${big ? "mt-5 h-3" : "mt-3 h-2"}`}>
        {/* rope */}
        <div className="absolute inset-0 overflow-hidden rounded-full bg-[#2a2622]">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              background: "repeating-linear-gradient(115deg, var(--accent) 0 7px, #ff9670 7px 10px)",
            }}
            initial={false}
            animate={{ width: `${yesPct}%` }}
            transition={spring}
          />
          <motion.div
            className="absolute inset-y-0 right-0 rounded-full"
            style={{ background: "repeating-linear-gradient(115deg, var(--bone) 0 7px, #cfc5b8 7px 10px)" }}
            initial={false}
            animate={{ width: `${100 - yesPct}%` }}
            transition={spring}
          />
        </div>
        {/* knot */}
        <motion.div
          aria-hidden
          className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bg bg-text shadow-[0_0_0_4px_rgba(255,122,77,0.18)] ${big ? "h-6 w-6" : "h-4 w-4"}`}
          initial={false}
          animate={{ left: `${yesPct}%` }}
          transition={spring}
        />
        {/* center mark */}
        <div aria-hidden className={`absolute left-1/2 -translate-x-1/2 bg-line-strong ${big ? "-top-2 h-7 w-px" : "-top-1.5 h-5 w-px"}`} />
      </div>
    </div>
  );
}
