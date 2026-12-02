"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { LAMPORTS_PER_SOL, PublicKey, type Keypair } from "@solana/web3.js";
import { AnchorProvider } from "@anchor-lang/core";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { PmAmmClient } from "@pm-amm/sdk";
import { useWallet, type Wallet as AdapterWallet } from "@solana/wallet-adapter-react";
import { NETWORK } from "@/lib/config";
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

  const signer = useMemo(() => {
    if (kind === "burner") return burner ? keypairSigner(burner) : null;
    if (adapter.publicKey && adapter.signTransaction && adapter.signAllTransactions)
      return { publicKey: adapter.publicKey, signTransaction: adapter.signTransaction, signAllTransactions: adapter.signAllTransactions };
    return null;
  }, [kind, burner, adapter.publicKey, adapter.signTransaction, adapter.signAllTransactions]);

  const client = useMemo(
    () => (signer ? PmAmmClient.fromProvider(new AnchorProvider(connection(), signer, { commitment: "confirmed" }), NETWORK.programId, NETWORK.usdcMint) : null),
    [signer],
  );
  const publicKey = signer?.publicKey ?? null;

  const refresh = useCallback(async () => {
    if (!publicKey) return setBalances(null);
    const c = connection();
    const [lamports, usdc] = await Promise.all([
      c.getBalance(publicKey).catch(() => 0),
      c
        .getTokenAccountBalance(getAssociatedTokenAddressSync(NETWORK.usdcMint, publicKey))
        .then((b) => Number(b.value.uiAmount ?? 0))
        .catch(() => 0),
    ]);
    setBalances({ sol: lamports / LAMPORTS_PER_SOL, usdc });
  }, [publicKey]);

  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const id = setInterval(refresh, 20000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [refresh]);

  const value: Ctx = {
    ready: !!burner,
    kind,
    publicKey,
    client,
    balances,
    refresh,
    useBurner: () => {
      localStorage.setItem(PREF, "burner");
      setKind("burner");
    },
    useExtension: async (name: string) => {
      adapter.select(name as AdapterWallet["adapter"]["name"]);
      localStorage.setItem(PREF, name);
      setKind("extension");
    },
    extensions: adapter.wallets,
    extensionName: kind === "extension" ? adapter.wallet?.adapter.name ?? null : null,
    importKey: (s: string) => {
      setBurner(importBurner(s));
      localStorage.setItem(PREF, "burner");
      setKind("burner");
    },
    exportKey: () => exportBurner(),
    newBurner: () => setBurner(resetBurner()),
    needsSol: !!balances && balances.sol < MIN_FEE_SOL,
  };
  return <FairWalletContext.Provider value={value}>{children}</FairWalletContext.Provider>;
}

export function useFairWallet() {
  const c = useContext(FairWalletContext);
  if (!c) throw new Error("useFairWallet outside provider");
  return c;
}
