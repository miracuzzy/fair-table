import { PublicKey } from "@solana/web3.js";

/**
 * Network lock. Fair Table only ever talks to Solana devnet with mock dollars.
 * The pm-AMM program uses the same address on mainnet, so the mint and the RPC
 * are pinned here and checked at runtime (see assertDevnet).
 */
export const NETWORK = {
  cluster: "devnet" as const,
  programId: new PublicKey("GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y"),
  /** Mock USDC on devnet, 6 decimals. Shown in the app as dollars. */
  usdcMint: new PublicKey("3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ"),
  usdcDecimals: 6,
  faucetUrl: "https://pm-amm-devnet.vercel.app/api/faucet",
  /** Devnet genesis hash, used to refuse any RPC that is not devnet. */
  genesisHash: "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG",
};

export const PUBLIC_RPC = "https://api.devnet.solana.com";

/** Browser RPC: an optional custom devnet endpoint, else the public one. */
export const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || PUBLIC_RPC;
/** Live updates still use the public devnet websocket; requests go through the app's own RPC route. */
export const DEVNET_WS = "wss://api.devnet.solana.com";
/** Devnet endpoint for the browser: an explicit public URL if set, else the app's /api/rpc pass-through. */
export function browserDevnetRpc(): string {
  if (process.env.NEXT_PUBLIC_RPC_URL) return process.env.NEXT_PUBLIC_RPC_URL;
  if (typeof window !== "undefined") return `${window.location.origin}/api/rpc`;
  return PUBLIC_RPC;
}

/**
 * Every table this app opens uses a vault id whose low 16 bits equal TABLE_TAG,
 * so the app can find its own tables among every bet vault on the program
 * without a database.
 */
export const TABLE_TAG = 0xf7ab;

export function newTableId(): bigint {
  const hi = BigInt(Math.floor(Math.random() * 0xffffffff)) + BigInt(1); // 32 random bits
  return (hi << BigInt(16)) | BigInt(TABLE_TAG);
}

export function isOurTable(vaultId: bigint | number): boolean {
  return (BigInt(vaultId) & BigInt(0xffff)) === BigInt(TABLE_TAG);
}

export const LIMITS = {
  questionBytes: 64,
  maxSeats: 8,
  minCommitSecs: 60,
  minMarketSecs: 420,
  defaultLpBps: 5000,
};

export type NetworkId = "devnet" | "mainnet";

/**
 * Mainnet mode (real USDC) is OFF unless the server sets MAINNET_ENABLED=1.
 * These are public constants only; whether it is on, its RPC and its caps come
 * from the server at runtime (see lib/server/env.ts and /api/config).
 */
export const MAINNET = {
  cluster: "mainnet" as const,
  programId: NETWORK.programId,
  /** Circle USDC on Solana mainnet, 6 decimals. */
  usdcMint: new PublicKey("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"),
  usdcDecimals: 6,
  genesisHash: "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d",
};

export type Caps = { maxStake: number; maxPot: number; maxTrade: number };
export const DEFAULT_MAINNET_CAPS: Caps = { maxStake: 5, maxPot: 20, maxTrade: 5 };

export function mintFor(net: NetworkId) {
  return net === "mainnet" ? MAINNET.usdcMint : NETWORK.usdcMint;
}

export function explorerTx(sig: string, net: NetworkId = "devnet") {
  return `https://solscan.io/tx/${sig}${net === "devnet" ? "?cluster=devnet" : ""}`;
}
export function explorerAccount(addr: string, net: NetworkId = "devnet") {
  return `https://solscan.io/account/${addr}${net === "devnet" ? "?cluster=devnet" : ""}`;
}
