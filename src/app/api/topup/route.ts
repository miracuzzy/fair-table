import { Connection, Keypair, LAMPORTS_PER_SOL, PublicKey, SystemProgram, Transaction, sendAndConfirmTransaction } from "@solana/web3.js";
import bs58 from "bs58";
import { NETWORK } from "@/lib/config";
import { devnetRpc, topupEnabled } from "@/lib/server/env";

/**
 * Optional test-SOL top-up for new wallets so they can pay devnet fees.
 * OFF unless TOPUP_ENABLED=1 and TOPUP_SECRET_KEY (a devnet-only key) are set.
 */
const enabled = topupEnabled;
const AMOUNT_SOL = Number(process.env.TOPUP_AMOUNT_SOL || 0.02);
const ONLY_BELOW_SOL = 0.01;
const lastByWallet = new Map<string, number>();
const lastByIp = new Map<string, number[]>();
let recentAll: number[] = [];
const MAX_PER_HOUR = 40;
const MAX_PER_DAY = 150;
let dayAll: number[] = [];
// Keep a reserve in the paying wallet so it never drains to zero.
const PAYER_FLOOR_SOL = 0.5;

export async function GET() {
  return Response.json({ enabled: enabled(), amount: AMOUNT_SOL });
}

export async function POST(req: Request) {
  // Devnet only: there is never a top-up on mainnet.
  if (new URL(req.url).searchParams.get("net") === "mainnet") return Response.json({ error: "No top-ups on mainnet" }, { status: 403 });
  if (!enabled()) return Response.json({ error: "Top-ups are switched off" }, { status: 403 });
  // Only this site's own pages may ask (browsers send this header; it stops other sites using the top-up).
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return Response.json({ error: "Top-ups only work from this site" }, { status: 403 });
  let wallet: PublicKey;
  try {
    const body = await req.json();
    wallet = new PublicKey(String(body.wallet));
  } catch {
    return Response.json({ error: "Send a valid wallet address" }, { status: 400 });
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const t = Date.now();
  if (t - (lastByWallet.get(wallet.toBase58()) ?? 0) < 3600_000) return Response.json({ error: "This wallet was topped up recently" }, { status: 429 });
  const recent = (lastByIp.get(ip) ?? []).filter((x) => t - x < 3600_000);
  if (recent.length >= 5) return Response.json({ error: "Too many top-ups from here, try later" }, { status: 429 });
  recentAll = recentAll.filter((x) => t - x < 3600_000);
  dayAll = dayAll.filter((x) => t - x < 86_400_000);
  if (dayAll.length >= MAX_PER_DAY) return Response.json({ error: "Top-ups are busy today, try again later" }, { status: 429 });
  if (recentAll.length >= MAX_PER_HOUR) return Response.json({ error: "Top-ups are busy, try again later" }, { status: 429 });

  const conn = new Connection(devnetRpc(), "confirmed");
  if ((await conn.getGenesisHash()) !== NETWORK.genesisHash) return Response.json({ error: "Not devnet" }, { status: 500 });
  const bal = await conn.getBalance(wallet);
  if (bal >= ONLY_BELOW_SOL * LAMPORTS_PER_SOL) return Response.json({ error: "This wallet already has enough for fees" }, { status: 409 });

  let payer: Keypair;
  try {
    payer = Keypair.fromSecretKey(bs58.decode(process.env.TOPUP_SECRET_KEY!));
  } catch {
    return Response.json({ error: "Top-up is misconfigured" }, { status: 500 });
  }
  if ((await conn.getBalance(payer.publicKey)) < PAYER_FLOOR_SOL * LAMPORTS_PER_SOL)
    return Response.json({ error: "Top-ups are paused for now. Try faucet.solana.com" }, { status: 503 });
  lastByWallet.set(wallet.toBase58(), t);
  lastByIp.set(ip, [...recent, t]);
  recentAll.push(t);
  dayAll.push(t);
  try {
    const tx = new Transaction().add(SystemProgram.transfer({ fromPubkey: payer.publicKey, toPubkey: wallet, lamports: Math.round(AMOUNT_SOL * LAMPORTS_PER_SOL) }));
    const signature = await sendAndConfirmTransaction(conn, tx, [payer], { commitment: "confirmed" });
    return Response.json({ signature, sol: AMOUNT_SOL });
  } catch {
    lastByWallet.delete(wallet.toBase58());
    return Response.json({ error: "Top-up failed, try again shortly" }, { status: 502 });
  }
}
