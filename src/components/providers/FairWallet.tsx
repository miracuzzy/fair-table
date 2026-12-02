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
};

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
  };
  return <FairWalletContext.Provider value={value}>{children}</FairWalletContext.Provider>;
}

export function useFairWallet() {
  const c = useContext(FairWalletContext);
  if (!c) throw new Error("useFairWallet outside provider");
  return c;
}
