import { Seat } from "./Seat";
import { SideTag } from "./SideMark";
import type { SeatInfo } from "./RoundTable";
import { shortAddr, usd } from "@/lib/format";

export function SeatList({ seats, winner, voided, you }: { seats: SeatInfo[]; winner?: "yes" | "no" | null; voided?: boolean; you?: string }) {
  if (!seats.length) return <p className="text-sm text-muted">No one has sat down yet. Be the first.</p>;
  return (
    <ul className="divide-y divide-line">
      {seats.map((s) => (
        <li key={s.address} className="flex items-center gap-2.5 py-3 sm:gap-3">
          <Seat address={s.address} side={s.side} size={32} muted={voided || (!!winner && winner !== s.side)} title="" />
          <span className="num flex min-w-0 flex-1 items-center gap-2 overflow-hidden whitespace-nowrap font-mono text-sm text-ink">
            {shortAddr(s.address)}
            {you === s.address && <span className="shrink-0 rounded-full bg-ink px-2 py-0.5 font-sans text-[11px] font-semibold text-white">You</span>}
          </span>
          <SideTag side={s.side} className="shrink-0" />
          <span className="num w-14 shrink-0 text-right text-sm font-semibold text-ink">{usd(s.amount)}</span>
        </li>
      ))}
    </ul>
  );
}
