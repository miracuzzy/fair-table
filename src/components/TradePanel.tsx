"use client";
import { useCallback, useEffect, useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import type { MarketAccount } from "@pm-amm/sdk";
import { motion } from "motion/react";
import { AnimatedNumber } from "./AnimatedNumber";
import { SideMark } from "./SideMark";
import { useFairWallet } from "./providers/FairWallet";
import { FundCta } from "./FundCta";
import { useTx } from "./providers/Tx";
import { connection } from "@/lib/client/rpc";
import { minOutput, quoteSwap } from "@/lib/pm-amm-helpers";
import { usd } from "@/lib/format";
import { capped, checkTrade } from "@/lib/client/caps";
import { useNetwork, useRpc } from "./providers/Network";

const AMOUNTS = [5, 10, 25];

/** Hook: the viewer's Yes / No slices on a market. */
export function useSlices(market: string | null) {
  const { client, publicKey } = useFairWallet();
  const { net, rpc } = useRpc();
  const [slices, setSlices] = useState<{ yes: number; no: number } | null>(null);
  const load = useCallback(async () => {
    if (!client || !publicKey || !market) return setSlices(null);
    const m = new PublicKey(market);
    const bal = (mint: PublicKey) =>
      connection(net, rpc)
        .getTokenAccountBalance(getAssociatedTokenAddressSync(mint, publicKey))
        .then((b) => Number(b.value.uiAmount ?? 0))
        .catch(() => 0);
    const [yes, no] = await Promise.all([bal(client.yesMint(m)), bal(client.noMint(m))]);
    setSlices({ yes, no });
  }, [client, publicKey, market, net, rpc]);
  useEffect(() => {
    const first = setTimeout(load, 0);
    const id = setInterval(load, 15000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [load]);
  return { slices, reload: load };
}

/** Trade a slice: buy into either side of a live table at the current price. */
export function TradePanel({ market, onDone }: { market: string; onDone?: () => void }) {
  const { client, needsFunds } = useFairWallet();
  const { run, busy } = useTx();
  const [side, setSide] = useState<"yes" | "no">("yes");
  const { caps, net } = useNetwork();
  const fundCta = net !== "mainnet" && needsFunds ? <FundCta /> : undefined;
  const amounts = caps ? capped([1, 2, 5], caps.maxTrade) : AMOUNTS;
  const [picked, setAmount] = useState(10);
  const amount = amounts.includes(picked) ? picked : amounts[amounts.length - 1];
  const [m, setM] = useState<MarketAccount | null>(null);
  const { slices, reload } = useSlices(market);

  const loadMarket = useCallback(async () => {
    if (!client) return;
    setM(await client.fetchMarket(new PublicKey(market)).catch(() => null));
  }, [client, market]);
  useEffect(() => {
    const first = setTimeout(loadMarket, 0);
    const id = setInterval(loadMarket, 10000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [loadMarket]);

  let quote: { out: number; fee: number } | null = null;
  try {
    quote = m ? quoteSwap(m, side === "yes" ? "usdcToYes" : "usdcToNo", amount * 1_000_000) : null;
  } catch {
    quote = null;
  }
  const shares = quote ? quote.out / 1e6 : 0;
  const each = shares > 0 ? amount / shares : 0;

  async function buy() {
    const dir = side === "yes" ? "usdcToYes" : "usdcToNo";
    await run(`Buying ${usd(amount)} of ${side === "yes" ? "Yes" : "No"}`, async (c) => {
      checkTrade(caps, amount);
      const fresh = await c.fetchMarket(new PublicKey(market));
      const q = quoteSwap(fresh!, dir, amount * 1_000_000);
      return c.send.swap(new PublicKey(market), dir, amount * 1_000_000, minOutput(q));
    });
    reload();
    loadMarket();
    onDone?.();
  }
  async function sell(which: "yes" | "no") {
    const held = which === "yes" ? slices?.yes : slices?.no;
    if (!held) return;
    const raw = Math.floor(held * 1_000_000);
    const dir = which === "yes" ? "yesToUsdc" : "noToUsdc";
    await run(`Selling your ${which === "yes" ? "Yes" : "No"} slices`, async (c) => {
      const fresh = await c.fetchMarket(new PublicKey(market));
      const q = quoteSwap(fresh!, dir, raw);
      return c.send.swap(new PublicKey(market), dir, raw, minOutput(q));
    });
    reload();
    loadMarket();
    onDone?.();
  }

  return (
    <div className="rounded-[28px] bg-surface p-6 shadow-[var(--shadow-lift)] ring-1 ring-line">
      <h2 className="display text-2xl font-semibold text-ink">Trade a slice</h2>
      <p className="mt-1 text-sm text-muted">Seats are locked, but you can still back a side. Each slice pays $1 if its side wins.</p>
      <div role="radiogroup" aria-label="Side to buy" className="relative mt-5 grid grid-cols-2 gap-1 rounded-2xl bg-sunk p-1">
        {(["yes", "no"] as const).map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={side === s}
            onClick={() => setSide(s)}
            className={`relative z-10 flex h-12 items-center justify-center gap-2 rounded-xl text-[15px] font-semibold ${side === s ? (s === "yes" ? "text-accent-ink" : "text-ink") : "text-muted hover:text-ink"}`}
          >
            {side === s && (
              <motion.span layoutId="trade-pill" className={`absolute inset-0 -z-10 rounded-xl ${s === "yes" ? "bg-accent" : "bg-no-soft ring-2 ring-inset ring-no"}`} transition={{ type: "spring", stiffness: 420, damping: 32 }} />
            )}
            {s === "yes" ? <svg aria-hidden width="12" height="12" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4.5" fill={side === s ? "#fff" : "var(--accent)"} /></svg> : <SideMark side="no" size={12} />}
            {s === "yes" ? "Yes" : "No"}
          </button>
        ))}
      </div>
      <fieldset className="mt-4">
        <legend className="sr-only">Amount</legend>
        <div className="grid grid-cols-3 gap-2">
          {amounts.map((a) => (
            <button key={a} type="button" aria-pressed={amount === a} onClick={() => setAmount(a)} className={`num h-11 rounded-xl text-sm font-semibold ${amount === a ? "bg-ink text-white" : "bg-surface text-ink ring-1 ring-line-strong"}`}>
              {usd(a)}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="mt-5 rounded-2xl bg-sunk px-4 py-3.5">
        <div className="flex items-end justify-between">
          <span className="pb-1 text-sm text-muted">You get about</span>
          <span className="text-right">
            <AnimatedNumber value={shares} format={(n) => n.toFixed(2)} className="num display text-3xl font-semibold text-ink" />
            <span className="ml-1 text-sm font-semibold text-ink">slices</span>
            <span className="sr-only">{shares.toFixed(2)} slices</span>
          </span>
        </div>
        <p className="num mt-1 text-right text-xs text-muted">{each ? `about ${usd(each, true)} each, pays ${usd(shares, true)} if ${side === "yes" ? "Yes" : "No"} wins` : "Loading price…"}</p>
      </div>
      {caps && <p className="mt-3 rounded-xl bg-no-soft px-3 py-2 text-center text-xs font-medium text-no-ink">Real-money trades are limited to {usd(caps.maxTrade)} each.</p>}
      {fundCta ?? (
      <button
        type="button"
        disabled={!quote || !!busy}
        onClick={buy}
        className="mt-5 h-14 w-full rounded-2xl bg-accent text-[16px] font-semibold text-accent-ink shadow-[0_10px_24px_-10px_rgba(75,58,232,0.7)] transition-transform enabled:hover:-translate-y-0.5 disabled:opacity-80"
      >
        Buy {usd(amount)} of {side === "yes" ? "Yes" : "No"}
      </button>
      )}
      <p className="mt-3 text-center text-xs leading-relaxed text-muted">
        Each trade pays a 2% fee: half goes back into this pot, half to the pm-AMM protocol. If nobody makes the call and the table is called off, only matched Yes + No pairs are worth $1; a single side is worth nothing.
      </p>
      {slices && (slices.yes > 0.0001 || slices.no > 0.0001) && (
        <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
          <p className="font-semibold text-ink">Your slices</p>
          {(["yes", "no"] as const).map((s) =>
            (slices[s] ?? 0) > 0.0001 ? (
              <div key={s} className="flex items-center justify-between">
                <span className="num flex items-center gap-2 text-ink">
                  <SideMark side={s} size={9} /> {slices[s].toFixed(2)} {s === "yes" ? "Yes" : "No"}
                </span>
                <button type="button" disabled={!!busy} onClick={() => sell(s)} className="font-semibold text-accent underline underline-offset-4">
                  Sell
                </button>
              </div>
            ) : null,
          )}
        </div>
      )}
    </div>
  );
}
