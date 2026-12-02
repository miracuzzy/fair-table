"use client";
import Link from "next/link";
import { RoundTable, type SeatInfo } from "./RoundTable";
import { TugOfWar } from "./TugOfWar";
import { StatusChip } from "./StatusChip";
import { StakePanel } from "./StakePanel";
import { ClaimMoment } from "./ClaimMoment";
import { VoidPanel } from "./VoidPanel";
import { SeatList } from "./SeatList";
import { whenText, type TableSummary } from "./TableCard";
import { usd } from "@/lib/format";

export type ViewerSeat = SeatInfo & { claimed?: boolean; refunded?: boolean };

export function TableView({
  t,
  you,
  side,
  onStake,
  busy,
  onClaim,
  onRefund,
  claimHref,
}: {
  t: TableSummary;
  you?: ViewerSeat;
  side?: React.ReactNode;
  onStake?: (side: "yes" | "no", amount: number) => void;
  busy?: boolean;
  onClaim?: () => Promise<string | void> | void;
  onRefund?: () => Promise<string | void> | void;
  claimHref?: string;
}) {
  const voided = t.status === "refunded" || t.status === "short";
  const pot = t.yes + t.no;
  const winPool = t.winner === "yes" ? t.yes : t.no;
  const payout = you && t.winner === you.side && winPool > 0 ? (pot * you.amount) / winPool : 0;

  let panel: React.ReactNode = side;
  if (!panel) {
    if (t.status === "open") panel = <StakePanel yes={t.yes} no={t.no} onStake={onStake} busy={busy} />;
    else if (t.status === "settled" && you && t.winner === you.side)
      panel = <ClaimMoment side={you.side} stake={you.amount} payout={payout} onClaim={onClaim} claimed={you.claimed} explorerHref={claimHref} />;
    else if (voided)
      panel = (
        <VoidPanel
          reason={t.status === "short" ? "Not enough money came in before seats closed." : "Nobody made the call in time, so the table was called off."}
          stake={you?.amount}
          side={you?.side}
          onRefund={onRefund}
          refunded={you?.refunded}
        />
      );
    else
      panel = (
        <div className="rounded-[28px] bg-surface p-6 shadow-[var(--shadow-soft)] ring-1 ring-line">
          <h2 className="display text-2xl font-semibold text-ink">{t.status === "settled" ? `${t.winner === "yes" ? "Yes" : "No"} took the pot` : "Seats are closed"}</h2>
          <p className="mt-2 leading-relaxed text-muted">
            {t.status === "settled"
              ? `${usd(pot)} went to the people who backed ${t.winner === "yes" ? "Yes" : "No"}.`
              : t.status === "live"
                ? "The pot is locked in. You can still trade a slice of either side until the deadline."
                : "The deadline has passed. The person making the call is up."}
          </p>
        </div>
      );
  }

  return (
    <section className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-8 px-5 pt-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12 lg:pt-14">
      <div className="min-w-0">
        <Link href="/#tables" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <svg aria-hidden width="14" height="14" viewBox="0 0 16 16"><path d="M13 8H4M7.5 4.5 4 8l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          All tables
        </Link>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <StatusChip status={t.status} />
          <span className="num text-sm font-medium text-muted">{whenText(t)}</span>
        </div>
        <h1 className="display mt-4 text-[2.3rem] font-semibold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl">{t.question}</h1>
        <div className="mt-8 rounded-[32px] bg-surface/60 p-5 ring-1 ring-line sm:p-8">
          <RoundTable pot={pot} seats={t.seats} size={380} state={voided ? "refunded" : (t.status as "open")} winner={t.winner ?? null} />
          <div className="mt-6">
            <TugOfWar yes={t.yes} no={t.no} winner={t.winner ?? null} voided={voided} />
          </div>
        </div>
      </div>
      <aside className="h-fit min-w-0 space-y-6 lg:sticky lg:top-8">
        {panel}
        <div className="rounded-[28px] bg-surface p-6 shadow-[var(--shadow-soft)] ring-1 ring-line">
          <div className="flex items-baseline justify-between">
            <h2 className="display text-xl font-semibold text-ink">At the table</h2>
            <span className="text-sm text-muted">{t.seats.length} seats</span>
          </div>
          <div className="mt-2">
            <SeatList seats={t.seats} winner={t.winner} voided={voided} you={you?.address} />
          </div>
        </div>
      </aside>
    </section>
  );
}
