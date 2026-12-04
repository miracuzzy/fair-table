"use client";
import { use, useState } from "react";
import Link from "next/link";
import { PublicKey } from "@solana/web3.js";
import { TableView } from "./TableView";
import { FundCta } from "./FundCta";
import { StakePanel } from "./StakePanel";
import { TradePanel, useSlices } from "./TradePanel";
import { ClaimMoment } from "./ClaimMoment";
import { VoidPanel } from "./VoidPanel";
import { ActionCard, PrimaryButton, SecondaryButton } from "./ActionCard";
import { SideTag } from "./SideMark";
import { useFairWallet } from "./providers/FairWallet";
import { useTx } from "./providers/Tx";
import { useLive } from "@/lib/client/useLive";
import { useNow } from "@/lib/client/useNow";
import { timeLeft, usd } from "@/lib/format";
import type { Side, Table } from "@/lib/types";
import { useNetwork } from "./providers/Network";
import { capped, checkStake } from "@/lib/client/caps";

function when(ts: number) {
  return new Date(ts * 1000).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" });
}

export function TableLive({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { q, config, net } = useNetwork();
  const { data, error, loading, reload } = useLive<{ table: Table; net?: string }>(config ? `/api/tables/${id}${q}` : null, 5000);
  const t = data?.net === net ? data?.table : undefined;
  if (!t) {
    return (
      <section className="mx-auto max-w-6xl px-5 pt-16 sm:px-8">
        {loading || !config || (data && data.net !== net) ? (
          <div aria-busy className="min-h-[120vh]">
            <div className="h-6 w-40 animate-pulse rounded-full bg-sunk" />
            <div className="mt-6 h-14 max-w-xl animate-pulse rounded-2xl bg-sunk" />
            <div className="mt-10 aspect-square max-w-sm animate-pulse rounded-full bg-sunk" />
          </div>
        ) : (
          <ActionCard title={error === "No table with that id" ? "We couldn't find that table" : "Couldn't load this table"} actions={<Link href="/" className="font-semibold text-accent underline underline-offset-4">See all tables</Link>}>
            {error === "No table with that id" ? "The link may be mistyped, or the table belongs to another app." : `${error ?? "Something went wrong"}. It will retry on its own.`}
          </ActionCard>
        )}
      </section>
    );
  }
  return <Loaded t={t} reload={reload} />;
}

function Loaded({ t, reload }: { t: Table; reload: () => void }) {
  const { publicKey, needsSol, needsFunds, funded } = useFairWallet();
  const { caps, net } = useNetwork();
  const { run, busy } = useTx();
  const now = useNow();
  const me = publicKey?.toBase58();
  const mine = t.seats.filter((s) => s.address === me);
  const stakeOf = (side: Side) => mine.filter((s) => s.side === side).reduce((a, s) => a + s.amount, 0);
  const myTotal = stakeOf("yes") + stakeOf("no");
  const primary: Side | null = myTotal ? (stakeOf("yes") >= stakeOf("no") ? "yes" : "no") : null;
  const collected = !!me && t.collected.includes(me);
  const isResolver = !!me && me === t.resolver;
  const isHost = !!me && (me === t.authority || me === t.resolver);
  const pda = new PublicKey(t.pda);
  const { slices, reload: reloadSlices } = useSlices(t.market);
  const [copied, setCopied] = useState(false);
  // Loaded only renders in the browser (after the table is fetched), so window is available.
  const origin = typeof window === "undefined" ? "https://fair-table.vercel.app" : window.location.origin;

  const act = async (label: string, ...steps: Parameters<typeof run>[1][]) => {
    const r = await run(label, ...steps);
    setTimeout(reload, 1200);
    return r;
  };

  const feeNote = needsSol && net === "mainnet" ? "Your wallet needs a little SOL for network fees." : undefined;
  const fundCta = net !== "mainnet" && needsFunds ? <FundCta /> : undefined;
  const room = caps ? Math.max(0, Math.min(caps.maxStake - myTotal, caps.maxPot - (t.yes + t.no))) : null;
  const stakeAmounts = caps ? capped([1, 2, 5], room || caps.maxStake) : undefined;
  const panels: React.ReactNode[] = [];

  if (t.status === "open") {
    panels.push(
      <StakePanel
        key="stake"
        yes={t.yes}
        no={t.no}
        busy={!!busy}
        title={myTotal ? "Add to your seat" : "Take a seat"}
        note={feeNote ?? (myTotal ? `You have ${usd(myTotal)} on ${primary === "yes" ? "Yes" : "No"}. If nobody makes the call, every stake is refunded.` : undefined)}
        amounts={stakeAmounts}
        cta={fundCta}
        blocked={caps && !room ? "At the real-money limit" : undefined}
        capNote={caps ? (room ? `Real-money limits: up to ${usd(caps.maxStake)} per seat and a ${usd(caps.maxPot)} pot. You can add up to ${usd(room, true)} here.` : "This table is at its real-money limit.") : undefined}
        onStake={(side, amount) =>
          act(`Putting ${usd(amount)} on ${side === "yes" ? "Yes" : "No"}`, async (c) => {
            if (caps) {
              // Re-read the table and your seat right before signing, so the limits hold even if others joined.
              const v = await c.fetchBetVault(pda);
              const pos = publicKey ? await c.fetchBetPosition(pda, publicKey) : null;
              const potNow = v ? (Number(v.yesTotal.toString()) + Number(v.noTotal.toString())) / 1e6 : 0;
              const mineNow = pos ? (Number(pos.yesAmount.toString()) + Number(pos.noAmount.toString())) / 1e6 : 0;
              checkStake(caps, { amount, potNow, mineNow });
            }
            return c.send.betCommit(pda, side, amount);
          })
        }
      />,
    );
    if (isHost)
      panels.push(
        <ActionCard key="host" title="You're hosting" tone="accent">
          Seats close {when(t.commitEnd)}. Then come back and start the table within {timeLeft(t.marketEnd - 300 - t.commitEnd)}, or everyone is refunded.
        </ActionCard>,
      );
  } else if (t.status === "ready") {
    panels.push(
      isHost ? (
        <ActionCard
          key="launch"
          title="Start the table"
          tone="accent"
          actions={
            <PrimaryButton disabled={!!busy} onClick={() => act("Starting the table", (c) => c.send.launchBetVault(pda))}>
              Start trading
            </PrimaryButton>
          }
        >
          Seats are closed with {usd(t.yes + t.no)} in the pot. Start it within {timeLeft(Math.max(0, t.marketEnd - 300 - (now ?? t.commitEnd)))} or everyone is refunded.
        </ActionCard>
      ) : (
        <ActionCard key="wait" title="Seats are closed">
          Waiting for the host to start the table. If it isn&apos;t started in time, every stake is refunded.
        </ActionCard>
      ),
    );
  } else if (t.status === "live" && t.market) {
    panels.push(<TradePanel key="trade" market={t.market} onDone={() => setTimeout(reload, 1200)} />);
    if (isResolver)
      panels.push(
        <ActionCard key="host" title="You make the call" tone="accent">
          After {when(t.marketEnd)}, come back and say whether it was Yes or No. The pot pays out right after.
        </ActionCard>,
      );
  } else if (t.status === "calling") {
    if (t.can.settle)
      panels.push(
        <ActionCard key="settle" title="The call is in" actions={<PrimaryButton disabled={!!busy} onClick={() => act("Settling the pot", (c) => c.send.settleBetVault(pda))}>Settle the pot</PrimaryButton>}>
          The answer has been recorded. Settle the pot so the winners can collect. Anyone can do this.
        </ActionCard>,
      );
    else if (t.can.resolve && isResolver)
      panels.push(
        <ActionCard
          key="resolve"
          title="Make the call"
          tone="accent"
          actions={
            <div className="grid grid-cols-2 gap-2">
              {(["yes", "no"] as const).map((s) => (
                <PrimaryButton
                  key={s}
                  disabled={!!busy}
                  className={s === "no" ? "!bg-ink !shadow-none" : ""}
                  onClick={() => act(`Calling it ${s === "yes" ? "Yes" : "No"}`, (c) => c.send.resolveBetVault(pda, s), (c) => c.send.settleBetVault(pda))}
                >
                  It&apos;s {s === "yes" ? "Yes" : "No"}
                </PrimaryButton>
              ))}
            </div>
          }
        >
          The deadline has passed. What happened? Your answer is final and pays out the pot.
        </ActionCard>,
      );
    else if (t.can.void)
      panels.push(
        <ActionCard key="void" title="Nobody made the call" actions={<SecondaryButton disabled={!!busy} onClick={() => act("Calling the table off", (c) => c.send.voidBetVault(pda))}>Call it off and refund everyone</SecondaryButton>}>
          The deadline for the call has passed. Anyone can now call the table off so every stake goes back.
        </ActionCard>,
      );
    else
      panels.push(
        <ActionCard key="waiting" title="Waiting on the call">
          {t.resolver === me ? "You make" : `${t.resolver.slice(0, 4)}…${t.resolver.slice(-4)} makes`} the call. If nobody calls it by {when(t.voidAt)}, anyone can call the table off and everyone is refunded.
        </ActionCard>,
      );
  } else if (t.status === "settled") {
    const won = t.winner && stakeOf(t.winner) > 0 ? stakeOf(t.winner) : 0;
    const winTotal = t.winner === "yes" ? t.yes : t.no;
    if (won)
      panels.push(
        <ClaimMoment
          key="claim"
          side={t.winner!}
          stake={won}
          payout={winTotal ? (t.payoutPool * won) / winTotal : won}
          claimed={collected || undefined}
          onClaim={() => act("Collecting your winnings", (c) => c.send.claimBet(pda))}
        />,
      );
    else if (myTotal)
      panels.push(
        <ActionCard
          key="lost"
          title={`${t.winner === "yes" ? "Yes" : "No"} took the pot`}
          actions={!collected && <SecondaryButton disabled={!!busy} onClick={() => act("Closing your seat", (c) => c.send.claimBet(pda))}>Close my seat</SecondaryButton>}
        >
          Your {usd(myTotal)} on {primary === "yes" ? "Yes" : "No"} didn&apos;t win this time.{!collected && " Closing your seat returns the small deposit it held."}
        </ActionCard>,
      );
    else
      panels.push(
        <ActionCard key="done" title={`${t.winner === "yes" ? "Yes" : "No"} took the pot`}>
          {usd(t.payoutPool)} was split between the people who backed {t.winner === "yes" ? "Yes" : "No"}.
        </ActionCard>,
      );
  } else if (t.status === "refunded" || t.status === "short") {
    const reason =
      t.status === "short"
        ? t.yes + t.no < t.minTotal
          ? `Less than the ${usd(t.minTotal)} minimum came in before seats closed.`
          : t.yes === 0 || t.no === 0
            ? "Only one side had seats when they closed."
            : "The table wasn't started in time."
        : "Nobody made the call in time, so the table was called off.";
    panels.push(
      <VoidPanel
        key="void"
        reason={reason}
        stake={myTotal || undefined}
        side={primary ?? undefined}
        refunded={collected || undefined}
        onRefund={() => act("Getting your stake back", (c) => (t.status === "short" ? c.send.refundBet(pda) : c.send.claimBet(pda)))}
      />,
    );
  }

  // Slices bought while trading pay out once the call is made and settled.
  if (t.market && t.marketResolved && slices) {
    const winning = t.winner === "yes" ? slices.yes : t.winner === "no" ? slices.no : 0;
    if (winning > 0.0001)
      panels.push(
        <ActionCard key="slices" title="Cash out your slices" actions={<PrimaryButton disabled={!!busy} onClick={async () => { await act("Cashing out slices", (c) => c.send.claimWinnings(new PublicKey(t.market!))); reloadSlices(); }}>Cash out {usd(winning, true)}</PrimaryButton>}>
          You hold {winning.toFixed(2)} winning slices. Each pays $1.
        </ActionCard>,
      );
  }

  // On a called-off table only matched Yes + No pairs keep value; warn anyone holding one side.
  if (t.market && !t.marketResolved && slices && (t.status === "calling" || t.status === "refunded")) {
    const single = Math.abs(slices.yes - slices.no);
    const heavy = slices.yes > slices.no ? "Yes" : "No";
    if (single > 0.0001)
      panels.push(
        <ActionCard key="single" title={t.status === "refunded" ? "Your unmatched slices" : "If this table is called off"}>
          {t.status === "refunded"
            ? `The table was called off. Seats are refunded, but your ${single.toFixed(2)} unmatched ${heavy} slices are worth nothing; only Yes + No pairs pay $1.`
            : `Seats would be refunded, but your ${single.toFixed(2)} unmatched ${heavy} slices would be worth nothing; only Yes + No pairs pay $1.`}
        </ActionCard>,
      );
  }

  const link = `${origin}/t/${t.id}${net === "mainnet" ? "?net=mainnet" : ""}`;
  const shareText = `Take a side on my table: "${t.question}"`;
  const share = (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-surface p-4 ring-1 ring-line sm:p-5">
      <div>
        <p className="font-semibold text-ink">Bring your friends</p>
        <p className="text-sm text-muted">Anyone with the link can take a seat while seats are open.</p>
      </div>
      <div className="flex flex-wrap gap-2">
      <a
        href={`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(shareText)}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex h-11 items-center rounded-xl bg-surface px-4 text-sm font-semibold text-ink ring-1 ring-line-strong hover:ring-ink/40"
      >
        Telegram
      </a>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${link}`)}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex h-11 items-center rounded-xl bg-surface px-4 text-sm font-semibold text-ink ring-1 ring-line-strong hover:ring-ink/40"
      >
        WhatsApp
      </a>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard?.writeText(link);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className="h-11 rounded-xl bg-ink px-4 text-sm font-semibold text-white"
      >
        {copied ? "Link copied" : "Copy link"}
      </button>
      </div>
    </div>
  );

  return (
    <TableView
      t={t}
      you={me}
      pda={t.pda}
      priceYes={t.status === "live" ? t.priceYes : undefined}
      caller={{ address: t.resolver, isHost: t.resolver === t.authority }}
      panel={
        <div className="space-y-6">
          {myTotal > 0 && t.status !== "settled" && !collected && (
            <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
              Your seat: <SideTag side={primary!} /> <span className="num font-semibold text-ink">{usd(myTotal)}</span>
            </p>
          )}
          {funded && !needsFunds && (
            <p role="status" className="rounded-2xl bg-accent-soft px-4 py-3 text-sm font-medium text-accent-deep">
              {funded.message}
            </p>
          )}
          {panels}
        </div>
      }
      extra={t.status === "open" ? share : null}
    />
  );
}
