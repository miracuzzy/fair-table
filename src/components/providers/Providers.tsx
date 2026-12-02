"use client";
import "@/lib/client/polyfill";
import { useMemo } from "react";
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-phantom";
import { SolflareWalletAdapter } from "@solana/wallet-adapter-solflare";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { RPC_URL } from "@/lib/config";
import { FairWalletProvider } from "./FairWallet";
import { TxProvider } from "./Tx";

export function Providers({ children }: { children: React.ReactNode }) {
  const wallets = useMemo(() => [new PhantomWalletAdapter(), new SolflareWalletAdapter({ network: WalletAdapterNetwork.Devnet })], []);
  return (
    <ConnectionProvider endpoint={RPC_URL}>
      <WalletProvider wallets={wallets} autoConnect localStorageKey="fairtable.adapter">
        <FairWalletProvider>
          <TxProvider>{children}</TxProvider>
        </FairWalletProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
