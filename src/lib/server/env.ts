import "server-only";
import { DEFAULT_MAINNET_CAPS, MAINNET, PUBLIC_RPC, type Caps } from "../config";

/** Server-side devnet RPC: explicit URL, else Helius (key never leaves the server), else public. */
export function devnetRpc(): string {
  if (process.env.SOLANA_RPC_URL) return process.env.SOLANA_RPC_URL;
  const key = process.env.HELIUS_API_KEY?.trim();
  if (key) return `https://devnet.helius-rpc.com/?api-key=${encodeURIComponent(key)}`;
  return process.env.NEXT_PUBLIC_RPC_URL || PUBLIC_RPC;
}

function capFrom(name: string, fallback: number): number {
  const v = Number(process.env[name]);
  return Number.isFinite(v) && v > 0 ? v : fallback;
}

export type MainnetConfig =
  | { enabled: false }
  | { enabled: true; serverRpc: string; browserRpc: string; genesisHash: string; caps: Caps; testCluster: boolean };

/**
 * Mainnet mode is on only with MAINNET_ENABLED=1 and MAINNET_RPC_URL set.
 * MAINNET_TEST_GENESIS_HASH exists only to point the mode at a local validator
 * cloned from mainnet for testing; leave it unset in any real deployment.
 */
export function mainnetConfig(): MainnetConfig {
  if (process.env.MAINNET_ENABLED !== "1") return { enabled: false };
  const serverRpc = process.env.MAINNET_RPC_URL?.trim();
  if (!serverRpc) return { enabled: false };
  const testGenesis = process.env.MAINNET_TEST_GENESIS_HASH?.trim();
  return {
    enabled: true,
    serverRpc,
    browserRpc: process.env.MAINNET_PUBLIC_RPC_URL?.trim() || serverRpc,
    genesisHash: testGenesis || MAINNET.genesisHash,
    testCluster: !!testGenesis,
    caps: {
      maxStake: capFrom("MAINNET_MAX_STAKE_USD", DEFAULT_MAINNET_CAPS.maxStake),
      maxPot: capFrom("MAINNET_MAX_POT_USD", DEFAULT_MAINNET_CAPS.maxPot),
      maxTrade: capFrom("MAINNET_MAX_TRADE_USD", DEFAULT_MAINNET_CAPS.maxTrade),
    },
  };
}

export function topupEnabled() {
  return process.env.TOPUP_ENABLED === "1" && !!process.env.TOPUP_SECRET_KEY;
}

/** Strip anything that looks like a key from error text before it reaches a browser. */
export function safeError(e: unknown, fallback = "Could not reach Solana"): string {
  const raw = e instanceof Error ? e.message : String(e ?? "");
  const clean = raw.replace(/(api[-_]?key=)[^&\s"']+/gi, "$1***").replace(/https?:\/\/[^\s"']+/g, "the RPC");
  return clean.slice(0, 200) || fallback;
}

export type NetParam = "devnet" | "mainnet";
/** Parse ?net= and refuse mainnet when the mode is off. */
export function netFrom(req: Request): { net: NetParam } | { refused: Response } {
  const net = new URL(req.url).searchParams.get("net") === "mainnet" ? "mainnet" : "devnet";
  if (net === "mainnet" && !mainnetConfig().enabled) return { refused: Response.json({ error: "Mainnet mode is off" }, { status: 403 }) };
  return { net };
}
