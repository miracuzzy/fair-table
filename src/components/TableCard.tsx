"use client";
import Link from "next/link";
import { RoundTable, type SeatInfo } from "./RoundTable";
import { StatusChip, type TableStatus } from "./StatusChip";
import { TugOfWar } from "./TugOfWar";
import { timeLeft } from "@/lib/format";

export type TableSummary = {
  id: string;
  question: string;
  status: TableStatus;
  yes: number;
  no: number;
  seats: SeatInfo[];
  secondsLeft: number;
  winner?: "yes" | "no" | null;
};

export function TableCard({ t }: { t: TableSummary }) {
  const when =
    t.status === "open" ? `Seats close in ${timeLeft(t.secondsLeft)}` :
    t.status === "live" ? `Called in ${timeLeft(t.secondsLeft)}` :
    t.status === "calling" ? "Deadline passed" :
    t.status === "settled" ? `${t.winner === "yes" ? "Yes" : "No"} took the pot` :
    t.status === "refunded" ? "Everyone got their stake back" : "Not enough in the pot";
  return (
    <Link
      href={`/t/${t.id}`}
      className="group relative flex w-[84vw] max-w-[360px] shrink-0 flex-col rounded-[28px] border border-line bg-surface/80 p-5 backdrop-blur transition-colors hover:border-line-strong sm:w-[340px]"
    >
      <div className="flex items-center justify-between">
        <StatusChip status={t.status} />
        <span className="num text-xs text-muted">{when}</span>
      </div>
      <h3 className="display mt-4 line-clamp-2 min-h-[3.2rem] text-[1.35rem] leading-snug text-text">{t.question}</h3>
      <div className="my-3">
        <RoundTable pot={t.yes + t.no} seats={t.seats} size={232} state={t.status === "short" ? "refunded" : t.status} />
      </div>
      <TugOfWar yes={t.yes} no={t.no} size="sm" winner={t.winner ?? null} />
      <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-text">
        Pull up a chair
        <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" className="transition-transform group-hover:translate-x-1">
          <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </Link>
  );
}
