"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { LAMPORTS_PER_SOL, PublicKey, type Keypair } from "@solana/web3.js";
import { AnchorProvider } from "@anchor-lang/core";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { PmAmmClient } from "@pm-amm/sdk";
import { useWallet, type Wallet as AdapterWallet } from "@solana/wallet-adapter-react";
import { NETWORK, mintFor } from "@/lib/config";
import { useNetwork, useRpc } from "./Network";
import { connection } from "@/lib/client/rpc";
import { exportBurner, importBurner, keypairSigner, loadOrCreateBurner, resetBurner } from "@/lib/client/burner";

export type WalletKind = "burner" | "extension";
type Balances = { sol: number; usdc: number };

type Ctx = {
  ready: boolean;
  kind: WalletKind;
  publicKey: PublicKey | null;
  client: PmAmmClient | null;
  balances: Balances | null;
  refresh: () => Promise<void>;
  useBurner: () => void;
  useExtension: (name: string) => Promise<void>;
  extensions: AdapterWallet[];
  extensionName: string | null;
  connectExtension: () => Promise<void>;
  importKey: (secret: string) => void;
  exportKey: () => string | null;
  newBurner: () => void;
  needsSol: boolean;
  /** Devnet only: the wallet has no play money or no SOL for fees yet. */
  needsFunds: boolean;
  funding: boolean;
  /** Devnet only: one tap for play money (pm-AMM faucet) and fee SOL (faucet drip or the app's top-up). */
  fund: () => Promise<FundResult>;
  /** The last successful one-tap funding, shown briefly once the panel switches to staking. */
  funded: FundResult | null;
};

export type FundResult = { ok: boolean; message: string; sig?: string };

const FairWalletContext = createContext<Ctx | null>(null);
const PREF = "fairtable.wallet";
export const MIN_FEE_SOL = 0.004;

export function FairWalletProvider({ children }: { children: React.ReactNode }) {
  const adapter = useWallet();
  const { net } = useNetwork();
  const { rpc } = useRpc();
  const [burner, setBurner] = useState<Keypair | null>(null);
  const [kind, setKind] = useState<WalletKind>("burner");
  const [balances, setBalances] = useState<Balances | null>(null);
  const [funding, setFunding] = useState(false);
  const [funded, setFunded] = useState<FundResult | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setBurner(loadOrCreateBurner());
      const pref = localStorage.getItem(PREF);
      if (pref && pref !== "burner") setKind("extension");
    }, 0);
    return () => clearTimeout(t);
  }, []);

  // Real money never touches a browser-held key: mainnet always uses a real wallet.
  const effKind: WalletKind = net === "mainnet" ? "extension" : kind;
  const signer = useMemo(() => {
    if (effKind === "burner") return burner ? keypairSigner(burner) : null;
    if (adapter.publicKey && adapter.signTransaction && adapter.signAllTransactions)
      return { publicKey: adapter.publicKey, signTransaction: adapter.signTransaction, signAllTransactions: adapter.signAllTransactions };
    return null;
  }, [effKind, burner, adapter.publicKey, adapter.signTransaction, adapter.signAllTransactions]);

  const client = useMemo(
    () => (signer ? PmAmmClient.fromProvider(new AnchorProvider(connection(net, rpc), signer, { commitment: "confirmed" }), NETWORK.programId, mintFor(net)) : null),
    [signer, net, rpc],
  );
  const publicKey = signer?.publicKey ?? null;

  const reqId = useRef(0);
  const refresh = useCallback(async () => {
    const id = ++reqId.current;
    if (!publicKey) return setBalances(null);
    const c = connection(net, rpc);
    const [lamports, usdc] = await Promise.all([
      c.getBalance(publicKey).catch(() => 0),
      c
        .getTokenAccountBalance(getAssociatedTokenAddressSync(mintFor(net), publicKey))
        .then((b) => Number(b.value.uiAmount ?? 0))
        .catch(() => 0),
    ]);
    // Ignore answers for a wallet or network that is no longer current.
    if (id === reqId.current) setBalances({ sol: lamports / LAMPORTS_PER_SOL, usdc });
  }, [publicKey, net, rpc]);

  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const id = setInterval(refresh, 20000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [refresh]);

  const fund = useCallback(async (): Promise<FundResult> => {
    if (net === "mainnet") return { ok: false, message: "There is no play money on mainnet." };
    if (!publicKey) return { ok: false, message: "Your wallet isn't ready yet. Try again in a second." };
    setFunding(true);
    const c = connection("devnet");
    const solNow = () => c.getBalance(publicKey).then((l) => l / LAMPORTS_PER_SOL).catch(() => 0);
    const usdcNow = () =>
      c
        .getTokenAccountBalance(getAssociatedTokenAddressSync(mintFor("devnet"), publicKey))
        .then((b) => Number(b.value.uiAmount ?? 0))
        .catch(() => 0);
    let sig: string | undefined;
    const notes: string[] = [];
    try {
      if ((await usdcNow()) < 50) {
        try {
          const r = await fetch(NETWORK.faucetUrl, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ wallet: publicKey.toBase58(), role: "player" }) });
          const b = await r.json().catch(() => ({}));
          if (r.status === 429 || /hour|rate|wait|already/i.test(b.error ?? "")) notes.push("Play money can be topped up once an hour per wallet.");
          else if (!r.ok || !b.signature) notes.push("The play-money tap is busy right now. Try again in a minute.");
          else {
            sig = b.signature;
            await c.confirmTransaction(b.signature, "confirmed");
          }
        } catch {
          notes.push("Couldn't reach the play-money tap. Try again in a minute.");
        }
      }
      // The faucet sometimes drips SOL too; only ask the app's top-up if fees are still missing.
      if ((await solNow()) < MIN_FEE_SOL) {
        try {
          const r = await fetch("/api/topup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ wallet: publicKey.toBase58() }) });
          const b = await r.json().catch(() => ({}));
          if (!r.ok) notes.push(`${b.error ?? "Fee SOL isn't available right now."} You can also get free devnet SOL at faucet.solana.com.`);
          else {
            sig = sig ?? b.signature;
            await c.confirmTransaction(b.signature, "confirmed").catch(() => {});
          }
        } catch {
          notes.push("Couldn't reach the fee top-up. You can get free devnet SOL at faucet.solana.com.");
        }
      }
      await refresh();
      const [u, sol] = await Promise.all([usdcNow(), solNow()]);
      const ok = u >= 1 && sol >= MIN_FEE_SOL;
      if (ok) {
        setFunded({ ok, sig, message: "You're all set with play money and fee SOL. Pick a side." });
        setTimeout(() => setFunded(null), 10_000);
      }
      return { ok, sig, message: ok ? "You're all set. Pick a side." : notes.join(" ") || "Still waiting for funds. Try again in a moment." };
    } finally {
      setFunding(false);
    }
  }, [net, publicKey, refresh]);

  const value: Ctx = {
    ready: net === "mainnet" ? true : !!burner,
    kind: effKind,
    publicKey,
    client,
    balances,
    refresh,
    useBurner: () => {
      if (net === "mainnet") return;
      localStorage.setItem(PREF, "burner");
      setKind("burner");
    },
    useExtension: async (name: string) => {
      adapter.select(name as AdapterWallet["adapter"]["name"]);
      localStorage.setItem(PREF, name);
      setKind("extension");
    },
    extensions: adapter.wallets,
    extensionName: effKind === "extension" ? adapter.wallet?.adapter.name ?? null : null,
    importKey: (s: string) => {
      if (net === "mainnet") throw new Error("Not on mainnet");
      setBurner(importBurner(s));
      localStorage.setItem(PREF, "burner");
      setKind("burner");
    },
    exportKey: () => (net === "mainnet" ? null : exportBurner()),
    newBurner: () => setBurner(resetBurner()),
    connectExtension: async () => {
      if (adapter.wallet && !adapter.connected) await adapter.connect().catch(() => {});
    },
    needsSol: !!balances && balances.sol < MIN_FEE_SOL,
    needsFunds: net !== "mainnet" && !!balances && (balances.sol < MIN_FEE_SOL || balances.usdc < 1),
    funding,
    fund,
    funded,
  };
  return <FairWalletContext.Provider value={value}>{children}</FairWalletContext.Provider>;
}

export function useFairWallet() {
  const c = useContext(FairWalletContext);
  if (!c) throw new Error("useFairWallet outside provider");
  return c;
}
