"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ComputeBudgetProgram, PublicKey } from "@solana/web3.js";
import { CU } from "@pm-amm/sdk";
import { CreateTable, type CreateInput } from "./CreateTable";
import { FundCta } from "./FundCta";
import { useFairWallet } from "./providers/FairWallet";
import { useTx } from "./providers/Tx";
import { LIMITS, newTableId } from "@/lib/config";
import { useNetwork } from "./providers/Network";
import { useConsent } from "./providers/Consent";
import { checkCreate } from "@/lib/client/caps";
import { MainnetWarning } from "./MainnetWarning";
import { usd } from "@/lib/format";

export function CreateLive() {
  const router = useRouter();
  const { publicKey, needsSol, needsFunds } = useFairWallet();
  const { run, busy } = useTx();
  const [err, setErr] = useState<string | null>(null);
  const { net, caps, q } = useNetwork();
  const consent = useConsent();

  async function create(i: CreateInput) {
    setErr(null);
    if (!publicKey) return setErr("Your wallet is still loading.");
    let resolver: PublicKey | undefined;
    let allowlist: PublicKey[] | undefined;
    try {
      if (i.caller === "someone") resolver = new PublicKey(i.callerAddress);
      if (i.privateTable) allowlist = i.allowlist.map((a) => new PublicKey(a)).slice(0, LIMITS.maxSeats);
    } catch {
      return setErr("One of those wallet addresses doesn't look right.");
    }
    const vaultId = newTableId();
    const market = Math.max(LIMITS.minMarketSecs, i.callSecs);
    const sigs = await run("Opening your table", async (c) => {
      checkCreate(caps, i.minTotal);
      const ix = await c.ix.initializeBetVault({
        authority: publicKey,
        vaultId,
        name: i.question,
        commitDurationSecs: Math.max(LIMITS.minCommitSecs, i.seatSecs),
        marketDurationSecs: market,
        minTotal: Math.round(i.minTotal * 1_000_000),
        lpBps: LIMITS.defaultLpBps,
        resolver,
        allowlist,
        voidGraceSecs: market <= 3600 ? 300 : 86400,
      });
      return c.sendIxs([ComputeBudgetProgram.setComputeUnitLimit({ units: CU.DEFAULT }), ix]);
    });
    if (sigs) router.push(`/t/${vaultId.toString()}${q}`);
  }

  if (net === "mainnet" && !consent.accepted)
    return (
      <section className="mx-auto max-w-2xl px-5 pt-8 sm:px-8 lg:pt-14">
        <p className="text-sm font-semibold text-no-ink">New real-money table</p>
        <h1 className="display mt-1 text-[2.4rem] font-semibold leading-[1] tracking-[-0.04em] text-ink sm:text-5xl">Open a table</h1>
        <div className="mt-8">
          <MainnetWarning caps={caps ?? undefined} onAccept={consent.accept} onCancel={() => router.push("/")} />
        </div>
      </section>
    );

  return (
    <CreateTable
      minimums={caps ? [5, 10, 20].filter((m) => m <= caps.maxPot) : undefined}
      capNote={caps ? `Real USDC. Limits: up to ${usd(caps.maxStake)} per seat and a ${usd(caps.maxPot)} pot per table. The person making the call decides the winner.` : undefined}
      onCreate={create}
      busy={busy === "Opening your table"}
      status={
        net !== "mainnet" && needsFunds && !err ? (
          <FundCta compact />
        ) : err || needsSol ? (
          <p className="rounded-2xl bg-no-soft p-3 text-sm text-no-ink">{err ?? (net === "mainnet" ? "Your wallet needs a little SOL for network fees." : "Your wallet needs a little test SOL for fees first. Open the wallet menu above.")}</p>
        ) : undefined
      }
    />
  );
}
