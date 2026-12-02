"use client";
import Link from "next/link";
import { RoundTable, type SeatInfo } from "./RoundTable";
import { StatusChip, type TableStatus } from "./StatusChip";
import { TugOfWar } from "./TugOfWar";
import { timeLeft } from "@/lib/format";
import { visualState } from "@/lib/status";
import { useNetwork } from "./providers/Network";

export type TableSummary = {
  id: string;
  question: string;
  status: TableStatus;
  yes: number;
  no: number;
  seats: SeatInfo[];
  secondsLeft: number;
  winner?: "yes" | "no" | null;
  priceYes?: number | null;
  /** What the winners split, once settled. */
  payoutPool?: number;
};

export function whenText(t: Pick<TableSummary, "status" | "secondsLeft" | "winner">) {
  return t.status === "open" ? `Seats close in ${timeLeft(t.secondsLeft)}` :
    t.status === "ready" ? `Starts within ${timeLeft(t.secondsLeft)}` :
    t.status === "live" ? `Called in ${timeLeft(t.secondsLeft)}` :
    t.status === "calling" ? "Deadline passed" :
    t.status === "settled" ? `${t.winner === "yes" ? "Yes" : "No"} took the pot` :
    t.status === "refunded" ? "Everyone got their stake back" : "Not enough in the pot";
}

export function TableCard({ t, href, interactive = true }: { t: TableSummary; href?: string; interactive?: boolean }) {
  const { q } = useNetwork();
  href = href ?? `/t/${t.id}${q}`;
  const voided = t.status === "refunded" || t.status === "short";
  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <StatusChip status={t.status} />
        <span className="num truncate text-xs font-medium text-muted">{whenText(t)}</span>
      </div>
      <h3 className="display mt-4 line-clamp-2 min-h-[3.1rem] text-[1.3rem] font-semibold leading-tight text-ink">{t.question}</h3>
      <div className="my-2">
        <RoundTable pot={t.status === "settled" && t.payoutPool ? t.payoutPool : t.yes + t.no} seats={t.seats} size={236} state={visualState(t.status)} winner={t.winner ?? null} showSides={false} />
      </div>
      <TugOfWar yes={t.yes} no={t.no} size="sm" winner={t.winner ?? null} voided={voided} priceYes={t.status === "live" && t.priceYes != null ? t.priceYes : undefined} />
      {interactive && (
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent">
          {t.status === "open" ? "Take a seat" : "See the table"}
          <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" className="transition-transform group-hover:translate-x-1">
            <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      )}
    </>
  );
  const cls = "group relative flex w-[82vw] max-w-[340px] shrink-0 flex-col rounded-[28px] bg-surface p-5 shadow-[var(--shadow-soft)] ring-1 ring-line sm:w-[320px]";
  if (!interactive) return <div className={cls}>{body}</div>;
  return (
    <Link href={href} className={`${cls} transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]`} style={{ borderRadius: 28 }}>
      {body}
    </Link>
  );
}
