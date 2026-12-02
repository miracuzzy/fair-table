"use client";
import { AnimatedNumber } from "./AnimatedNumber";
import { Seat } from "./Seat";
import { SideMark } from "./SideMark";
import { usd, shortAddr } from "@/lib/format";

export type SeatInfo = { address: string; side: "yes" | "no"; amount: number };
export type TableState = "open" | "live" | "calling" | "settled" | "refunded";

/**
 * The table seen from above: a soft plate with the pot glowing in the middle.
 * Yes seats gather on the left arc and No seats on the right, so the table
 * reads the same way as the rope below it. Scales to its container.
 */
export function RoundTable({
  pot,
  seats,
  size = 300,
  state = "open",
  winner = null,
  potLabel,
  showSides = true,
}: {
  pot: number;
  seats: SeatInfo[];
  size?: number;
  state?: TableState;
  winner?: "yes" | "no" | null;
  potLabel?: string;
  showSides?: boolean;
}) {
  const yes = seats.filter((s) => s.side === "yes");
  const no = seats.filter((s) => s.side === "no");
  // positions as percentages of the box so the whole table scales
  const place = (list: SeatInfo[], left: boolean) =>
    list.map((s, i) => {
      const n = list.length;
      const spread = Math.min(130, 32 * n);
      const start = 180 - spread / 2;
      const deg = n === 1 ? 180 : start + (spread * i) / (n - 1);
      const a = ((left ? deg : deg - 180) * Math.PI) / 180;
      return { s, x: Math.round((50 + 44 * Math.cos(a)) * 10) / 10, y: Math.round((50 + 44 * Math.sin(a)) * 10) / 10 };
    });
  const placed = [...place(yes, true), ...place(no, false)];
  const voided = state === "refunded";
  const label = potLabel ?? (voided ? "refunded" : state === "settled" ? `paid to ${winner === "no" ? "No" : "Yes"}` : "in the pot");

  return (
    <div
      className="relative mx-auto aspect-square w-full select-none"
      style={{ maxWidth: size, containerType: "inline-size" }}
      role="img"
      aria-label={`${usd(pot)} ${label}. ${yes.length} on Yes, ${no.length} on No.`}
    >
      {/* the plate */}
      <div
        className={`absolute rounded-full bg-surface ${voided ? "border-2 border-dashed border-line-strong" : ""}`}
        style={{ inset: "8%", boxShadow: voided ? "none" : "var(--shadow-plate)" }}
      />
      <div
        className="absolute rounded-full"
        style={{ inset: "17%", background: voided ? "#f6f3ee" : "linear-gradient(160deg, #fdfbf7, #f3ece1)", boxShadow: "inset 0 2px 10px rgba(22,20,43,0.06)" }}
      />
      {/* split line: Yes half / No half */}
      {!voided && (
        <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
          <path d="M50 17 V83" stroke="var(--line-strong)" strokeWidth="0.4" strokeDasharray="1.2 1.6" />
        </svg>
      )}
      {/* the glow */}
      {!voided && (
        <div
          aria-hidden
          className="pot-glow absolute rounded-full"
          style={{
            inset: "27%",
            background:
              state === "settled"
                ? winner === "no"
                  ? "radial-gradient(circle, rgba(255,176,80,0.75), rgba(255,176,80,0) 70%)"
                  : "radial-gradient(circle, rgba(124,108,255,0.6), rgba(124,108,255,0) 70%)"
                : "radial-gradient(circle at 40% 45%, rgba(124,108,255,0.5), transparent 60%), radial-gradient(circle at 62% 58%, rgba(255,176,80,0.55), transparent 62%)",
            filter: "blur(6px)",
          }}
        />
      )}
      {/* the pot */}
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <AnimatedNumber
            value={pot}
            format={(n) => usd(Math.round(n))}
            className={`num display block font-semibold leading-none ${voided ? "text-muted" : "text-ink"}`}
            style={{ fontSize: "clamp(1.4rem, 13cqw, 4.2rem)" }}
          />
          <span className="mt-1 block font-medium text-muted" style={{ fontSize: "clamp(0.72rem, 4cqw, 0.95rem)" }}>
            {label}
          </span>
        </div>
      </div>
      {/* side labels */}
      {showSides && !voided && (
        <>
          <span className="absolute left-[21%] top-1/2 hidden -translate-y-1/2 items-center gap-1 text-[11px] font-semibold text-accent-deep @[260px]:flex">
            <SideMark side="yes" size={7} />
            Yes
          </span>
          <span className="absolute right-[21%] top-1/2 hidden -translate-y-1/2 items-center gap-1 text-[11px] font-semibold text-no-ink @[260px]:flex">
            No
            <SideMark side="no" size={7} />
          </span>
        </>
      )}
      {/* the seats */}
      {placed.map(({ s, x, y }) => (
        <div
          key={s.address}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${x}%`, top: `${y}%`, width: "13%" }}
        >
          <Seat
            address={s.address}
            side={s.side}
            size="100%"
            muted={voided || (state === "settled" && winner !== s.side)}
            winner={state === "settled" && winner === s.side}
            title={`${shortAddr(s.address)}, ${usd(s.amount)} on ${s.side === "yes" ? "Yes" : "No"}`}
          />
        </div>
      ))}
    </div>
  );
}
