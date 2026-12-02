"use client";
import { motion } from "motion/react";
import { AnimatedNumber } from "./AnimatedNumber";
import { Seat } from "./Seat";
import { usd } from "@/lib/format";

export type SeatInfo = { address: string; side: "yes" | "no"; amount: number };

/**
 * The table: a round top with the pot glowing in the middle. Yes seats gather
 * on the left arc, No seats on the right, so the table reads like the rope.
 */
export function RoundTable({
  pot,
  seats,
  size = 300,
  state = "open",
  potLabel = "in the pot",
}: {
  pot: number;
  seats: SeatInfo[];
  size?: number;
  state?: "open" | "live" | "calling" | "settled" | "refunded";
  potLabel?: string;
}) {
  const r = size / 2;
  const seatR = r - 8;
  const seatSize = Math.max(26, Math.round(size * 0.115));
  const yes = seats.filter((s) => s.side === "yes");
  const no = seats.filter((s) => s.side === "no");
  const place = (list: SeatInfo[], left: boolean) =>
    list.map((s, i) => {
      const n = list.length;
      const spread = Math.min(140, 34 * n);
      const start = 180 - spread / 2;
      const deg = n === 1 ? 180 : start + (spread * i) / (n - 1);
      const a = ((left ? deg : deg - 180) * Math.PI) / 180;
      return { s, x: Math.round(r + seatR * Math.cos(a)), y: Math.round(r + seatR * Math.sin(a)) };
    });
  const placed = [...place(yes, true), ...place(no, false)];
  const dim = state === "refunded";

  return (
    <div className="relative mx-auto select-none" style={{ width: size, height: size }}>
      {/* glow under the pot */}
      <div
        aria-hidden
        className={`pot-glow absolute rounded-full ${dim ? "opacity-20" : ""}`}
        style={{
          inset: size * 0.2,
          background: "radial-gradient(closest-side, rgba(255,122,77,0.55), rgba(255,122,77,0.12) 55%, transparent 75%)",
          filter: "blur(6px)",
        }}
      />
      <svg aria-hidden width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="absolute inset-0">
        <defs>
          <radialGradient id="top" cx="50%" cy="42%" r="60%">
            <stop offset="0%" stopColor="#24201c" />
            <stop offset="70%" stopColor="#171412" />
            <stop offset="100%" stopColor="#100e0c" />
          </radialGradient>
        </defs>
        <circle cx={r} cy={r} r={r - 22} fill="url(#top)" stroke="var(--line-strong)" strokeWidth="1" />
        <circle cx={r} cy={r} r={r - 34} fill="none" stroke="var(--line)" strokeDasharray="2 7" />
        {/* the dividing seam between the two sides */}
        <line x1={r} y1={30} x2={r} y2={size - 30} stroke="var(--line)" strokeWidth="1" />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <AnimatedNumber
          value={pot}
          format={(n) => usd(Math.round(n))}
          className={`display num leading-none text-text ${dim ? "opacity-60" : ""}`}
          style={{ fontSize: Math.round(size * 0.17) }}
        />
        <span className="sr-only">{usd(pot)}</span>
        <span className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-muted">{potLabel}</span>
      </div>

      {placed.map(({ s, x, y }, i) => (
        <motion.div
          key={s.address + s.side}
          className="absolute"
          style={{ left: x - seatSize / 2, top: y - seatSize / 2 }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: dim ? 0.55 : 1, scale: 1 }}
          transition={{ delay: 0.08 * i, type: "spring", stiffness: 260, damping: 18 }}
        >
          <Seat address={s.address} side={s.side} size={seatSize} title={`${s.side === "yes" ? "Yes" : "No"}, ${usd(s.amount)}`} />
        </motion.div>
      ))}
    </div>
  );
}
