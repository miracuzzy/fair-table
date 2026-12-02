"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ComputeBudgetProgram, PublicKey } from "@solana/web3.js";
import { CU } from "@pm-amm/sdk";
import { CreateTable, type CreateInput } from "./CreateTable";
import { useFairWallet } from "./providers/FairWallet";
import { useTx } from "./providers/Tx";
import { LIMITS, newTableId } from "@/lib/config";

export function CreateLive() {
  const router = useRouter();
  const { publicKey, needsSol } = useFairWallet();
  const { run, busy } = useTx();
  const [err, setErr] = useState<string | null>(null);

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
    if (sigs) router.push(`/t/${vaultId.toString()}`);
  }

  return (
    <CreateTable
      onCreate={create}
      busy={busy === "Opening your table"}
      status={
        err || needsSol ? (
          <p className="rounded-2xl bg-no-soft p-3 text-sm text-no-ink">{err ?? "Your wallet needs a little test SOL for fees first. Open the wallet menu above."}</p>
        ) : undefined
      }
    />
  );
}
