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

export function explorerTx(sig: string) {
  return `https://solscan.io/tx/${sig}?cluster=devnet`;
}
export function explorerAccount(addr: string) {
  return `https://solscan.io/account/${addr}?cluster=devnet`;
}
