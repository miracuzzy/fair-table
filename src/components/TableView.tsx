"use client";
import Link from "next/link";
import { RoundTable, type SeatInfo } from "./RoundTable";
import { visualState } from "@/lib/status";
import { TugOfWar } from "./TugOfWar";
import { StatusChip } from "./StatusChip";
import { SeatList } from "./SeatList";
import { whenText, type TableSummary } from "./TableCard";
import { explorerAccount } from "@/lib/config";
import { useNetwork } from "./providers/Network";

export type ViewerSeat = SeatInfo & { claimed?: boolean; refunded?: boolean };


export function TableView({
  t,
  you,
  panel,
  pda,
  priceYes,
  extra,
  caller,
}: {
  t: TableSummary;
  you?: string;
  panel: React.ReactNode;
  pda?: string;
  priceYes?: number | null;
  extra?: React.ReactNode;
  /** Who makes the call, and whether they also opened the table. */
  caller?: { address: string; isHost: boolean };
}) {
  const { net, q } = useNetwork();
  const voided = t.status === "refunded" || t.status === "short";
  const pot = t.status === "settled" && t.payoutPool ? t.payoutPool : t.yes + t.no;
  return (
    <section className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-8 px-5 pt-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12 lg:pt-14">
      <div className="min-w-0">
        <Link href={`/${q}#tables`} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <svg aria-hidden width="14" height="14" viewBox="0 0 16 16"><path d="M13 8H4M7.5 4.5 4 8l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          All tables
        </Link>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <StatusChip status={t.status} />
          <span className="num text-sm font-medium text-muted">{whenText(t)}</span>
        </div>
        <h1 className="display mt-4 text-[2.3rem] font-semibold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl">{t.question}</h1>
        {caller && (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
            Who makes the call:{" "}
            <a href={explorerAccount(caller.address, net)} target="_blank" rel="noreferrer" className="num font-semibold text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink">
              {caller.address === you ? "you" : `${caller.address.slice(0, 4)}…${caller.address.slice(-4)}`}
            </a>
            {caller.isHost ? ", who also opened this table." : ", who did not open this table."} Their answer decides who wins, so only take a seat if you trust them.
          </p>
        )}
        <div className="mt-8 rounded-[32px] bg-surface/60 p-5 ring-1 ring-line sm:p-8">
          <RoundTable pot={pot} seats={t.seats} size={380} state={visualState(t.status)} winner={t.winner ?? null} />
          <div className="mt-6">
            <TugOfWar yes={t.yes} no={t.no} winner={t.winner ?? null} voided={voided} priceYes={priceYes ?? undefined} />
          </div>
        </div>
        {extra}
      </div>
      <aside className="h-fit min-w-0 space-y-6 lg:sticky lg:top-8">
        {panel}
        <div className="rounded-[28px] bg-surface p-6 shadow-[var(--shadow-soft)] ring-1 ring-line">
          <div className="flex items-baseline justify-between">
            <h2 className="display text-xl font-semibold text-ink">At the table</h2>
            <span className="text-sm text-muted">{t.seats.length} {t.seats.length === 1 ? "seat" : "seats"}</span>
          </div>
          <div className="mt-2">
            <SeatList seats={t.seats} winner={t.winner} voided={voided} you={you} />
          </div>
          {pda && (
            <a href={explorerAccount(pda, net)} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm font-semibold text-accent underline underline-offset-4">
              See this table on the explorer
            </a>
          )}
        </div>
      </aside>
    </section>
  );
}
