import "server-only";
import { Connection, PublicKey, type VersionedTransactionResponse } from "@solana/web3.js";
import { PmAmmClient, decodeName, type BetVaultAccount } from "@pm-amm/sdk";
import bs58 from "bs58";
import { NETWORK, TABLE_TAG, mintFor, type NetworkId } from "../config";
import { devnetRpc, mainnetConfig } from "./env";
import { marketState, fetchMarkets } from "../pm-amm-helpers";
import type { SeatInfo, Side, Table } from "../types";

const LAUNCH_BUFFER = 300; // launch needs the market deadline > now + 300s

type Chain = { conn: Connection; client: PmAmmClient; checked: Promise<void> | null };
const chains: Partial<Record<NetworkId, Chain>> = {};

/**
 * A read-only client for one network. Devnet is the default and is pinned to the
 * devnet genesis hash. Mainnet refuses unless the server enabled it, and is
 * pinned to the mainnet genesis hash.
 */
export async function chain(net: NetworkId = "devnet") {
  let rpc: string;
  let genesis: string;
  if (net === "mainnet") {
    const m = mainnetConfig();
    if (!m.enabled) throw new Error("Mainnet mode is off");
    rpc = m.serverRpc;
    genesis = m.genesisHash;
  } else {
    rpc = devnetRpc();
    genesis = NETWORK.genesisHash;
  }
  let c = chains[net];
  if (!c) {
    const conn = new Connection(rpc, { commitment: "confirmed", disableRetryOnRateLimit: false });
    c = chains[net] = { conn, client: PmAmmClient.readOnly(conn, NETWORK.programId, mintFor(net)), checked: null };
  }
  if (!c.checked) {
    const cc = c;
    cc.checked = cc.conn.getGenesisHash().then((g) => {
      if (g !== genesis) throw new Error(net === "mainnet" ? "RPC is not Solana mainnet" : "RPC is not Solana devnet");
    });
    cc.checked.catch(() => (cc.checked = null));
  }
  await c.checked;
  return { conn: c.conn, client: c.client };
}

const dollars = (bn: { toString(): string }) => Number(bn.toString()) / 1_000_000;
const now = () => Math.floor(Date.now() / 1000);

// Transactions never change once confirmed, so decoded history is kept forever.
type Decoded = { sig: string; slot: number; events: { kind: "commit" | "claim" | "refund"; owner: string; side?: Side; amount?: number }[] };
const txCache = new Map<string, Decoded>();

async function history(pda: PublicKey, net: NetworkId): Promise<Decoded[]> {
  const { conn, client } = await chain(net);
  const sigs = await conn.getSignaturesForAddress(pda, { limit: 500 });
  const fresh = sigs.filter((s) => !s.err && !txCache.has(s.signature)).map((s) => s.signature);
  // The public RPC rate-limits batch calls, so fetch a few at a time and back off on 429s.
  let i = 0;
  const worker = async () => {
    while (i < fresh.length) {
      const sig = fresh[i++];
      for (let attempt = 0; attempt < 5; attempt++) {
        try {
          const tx = await conn.getTransaction(sig, { maxSupportedTransactionVersion: 0, commitment: "confirmed" });
          if (tx) txCache.set(sig, decodeTx(sig, tx, client));
          break;
        } catch {
          await new Promise((r) => setTimeout(r, 400 * 2 ** attempt));
        }
      }
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  return sigs.map((s) => txCache.get(s.signature)).filter((x): x is Decoded => !!x);
}

function decodeTx(sig: string, tx: VersionedTransactionResponse, client: PmAmmClient): Decoded {
  const msg = tx.transaction.message;
  const keys = msg.getAccountKeys({ accountKeysFromLookups: tx.meta?.loadedAddresses });
  const events: Decoded["events"] = [];
  for (const ix of msg.compiledInstructions) {
    if (!keys.get(ix.programIdIndex)?.equals(NETWORK.programId)) continue;
    let d: { name: string; data: Record<string, unknown> } | null = null;
    try {
      const coder = client.program.coder.instruction as unknown as { decode(b: Buffer): { name: string; data: Record<string, unknown> } | null };
      d = coder.decode(Buffer.from(ix.data));
    } catch {
      continue;
    }
    if (!d) continue;
    const owner = keys.get(ix.accountKeyIndexes[0])?.toBase58();
    if (!owner) continue;
    if (d.name === "betCommit") {
      const side = (d.data.side as Record<string, unknown>)?.yes !== undefined ? "yes" : "no";
      events.push({ kind: "commit", owner, side, amount: dollars(d.data.amount as { toString(): string }) });
    } else if (d.name === "claimBet") events.push({ kind: "claim", owner });
    else if (d.name === "refundBet") events.push({ kind: "refund", owner });
  }
  return { sig, slot: tx.slot, events };
}

function statusOf(v: BetVaultAccount, t: number, marketResolved: boolean): Table["status"] {
  if (v.voided) return "refunded";
  if (v.settled) return "settled";
  const commitEnd = v.commitEndTs.toNumber();
  const marketEnd = v.marketEndTs.toNumber();
  const total = v.yesTotal.add(v.noTotal);
  if (!v.launched) {
    if (t < commitEnd && !v.refunding) return "open";
    const invalidOdds = v.yesTotal.isZero() || v.noTotal.isZero();
    if (v.refunding || total.lt(v.minTotal) || invalidOdds || t + LAUNCH_BUFFER >= marketEnd) return "short";
    return "ready";
  }
  if (t < marketEnd && !marketResolved) return "live";
  return "calling";
}

type Pos = { vault: PublicKey; owner: PublicKey; yesAmount: { toString(): string }; noAmount: { toString(): string } };

async function positions(net: NetworkId, vault?: PublicKey): Promise<Pos[]> {
  const { client } = await chain(net);
  const ns = client.program.account as unknown as { betPosition: { all(f?: unknown[]): Promise<{ account: Pos }[]> } };
  const rows = await ns.betPosition.all(vault ? [{ memcmp: { offset: 8, bytes: vault.toBase58() } }] : undefined);
  return rows.map((r) => r.account);
}

async function build(pda: PublicKey, v: BetVaultAccount, price: { p: number; resolved: boolean } | null, pos: Pos[], withHistory: boolean, net: NetworkId): Promise<Table> {
  const t = now();
  const commitEnd = v.commitEndTs.toNumber();
  const marketEnd = v.marketEndTs.toNumber();
  const voidAt = marketEnd + v.voidGraceSecs.toNumber();
  const marketResolved = price?.resolved ?? false;
  const status = statusOf(v, t, marketResolved);
  const agg = new Map<string, SeatInfo>();
  const collected = new Set<string>();
  for (const p of pos) {
    if (!p.vault.equals(pda)) continue;
    const y = dollars(p.yesAmount), n = dollars(p.noAmount);
    if (y > 0) agg.set(`${p.owner.toBase58()}:yes`, { address: p.owner.toBase58(), side: "yes", amount: y });
    if (n > 0) agg.set(`${p.owner.toBase58()}:no`, { address: p.owner.toBase58(), side: "no", amount: n });
  }
  const hist = withHistory ? await history(pda, net) : [];
  if (hist.length) agg.clear();
  for (const h of [...hist].reverse()) {
    for (const e of h.events) {
      if (e.kind === "commit") {
        const key = `${e.owner}:${e.side}`;
        const cur = agg.get(key);
        agg.set(key, { address: e.owner, side: e.side!, amount: (cur?.amount ?? 0) + (e.amount ?? 0) });
      } else collected.add(e.owner);
    }
  }
  // Refunds shrink the on-chain totals; for called-off tables show what was staked.
  let yes = dollars(v.yesTotal);
  let no = dollars(v.noTotal);
  if (status === "short" || status === "refunded") {
    const seats = [...agg.values()];
    yes = Math.max(yes, seats.filter((x) => x.side === "yes").reduce((a, x) => a + x.amount, 0));
    no = Math.max(no, seats.filter((x) => x.side === "no").reduce((a, x) => a + x.amount, 0));
  }
  const winner: Side | null = v.winningSide === 1 ? "yes" : v.winningSide === 2 ? "no" : null;
  const secondsLeft = status === "open" ? commitEnd - t : status === "live" ? marketEnd - t : status === "ready" ? marketEnd - LAUNCH_BUFFER - t : status === "calling" ? Math.max(0, voidAt - t) : 0;
  return {
    id: v.vaultId.toString(),
    pda: pda.toBase58(),
    question: decodeName(v.name),
    status,
    yes,
    no,
    minTotal: dollars(v.minTotal),
    seats: [...agg.values()],
    collected: [...collected],
    secondsLeft,
    commitEnd,
    marketEnd,
    voidAt,
    authority: v.authority.toBase58(),
    resolver: v.resolver.toBase58(),
    market: v.launched ? v.market.toBase58() : null,
    launched: v.launched,
    settled: v.settled,
    voided: v.voided,
    winner,
    payoutPool: dollars(v.payoutPool),
    priceYes: price?.p ?? null,
    marketResolved,
    can: {
      stake: status === "open",
      launch: status === "ready",
      trade: status === "live",
      resolve: v.launched && !v.settled && !v.voided && !marketResolved && t >= marketEnd,
      settle: v.launched && !v.settled && !v.voided && marketResolved,
      void: v.launched && !v.settled && !v.voided && !marketResolved && t >= voidAt,
      refund: status === "short",
      claim: v.settled || v.voided,
    },
    updatedAt: Date.now(),
  };
}

async function pricesFor(vaults: BetVaultAccount[], net: NetworkId) {
  const { client } = await chain(net);
  const launched = vaults.filter((v) => v.launched);
  const ms = launched.length ? await fetchMarkets(client, launched.map((v) => v.market)) : [];
  const out = new Map<string, { p: number; resolved: boolean }>();
  launched.forEach((v, i) => {
    const m = ms[i];
    if (m) {
      const s = marketState(m);
      out.set(v.market.toBase58(), { p: s.price, resolved: s.resolved });
    }
  });
  return out;
}

const TAG_BYTES = bs58.encode(Uint8Array.from([TABLE_TAG & 0xff, TABLE_TAG >> 8]));
const listCache: Partial<Record<NetworkId, { at: number; data: Table[] }>> = {};
const listInflight: Partial<Record<NetworkId, Promise<Table[]>>> = {};

/** Every table this app has opened on a network, newest activity first. Cached for a few seconds. */
export async function listTables(net: NetworkId = "devnet"): Promise<Table[]> {
  const cached = listCache[net];
  if (cached && Date.now() - cached.at < 8000) return cached.data;
  if (listInflight[net]) return listInflight[net]!;
  listInflight[net] = (async () => {
    const { client } = await chain(net);
    const ns = client.program.account as unknown as {
      betVault: { all(f: unknown[]): Promise<{ publicKey: PublicKey; account: BetVaultAccount }[]> };
    };
    // vault_id is a u64 at byte 72 (8 discriminator + authority + resolver); its low 2 bytes are our tag
    const rows = await ns.betVault.all([{ memcmp: { offset: 72, bytes: TAG_BYTES } }]);
    const [prices, pos] = await Promise.all([pricesFor(rows.map((r) => r.account), net), positions(net)]);
    const tables: Table[] = [];
    for (const r of rows) {
      const t0 = Math.floor(Date.now() / 1000);
      const closed = r.account.settled || r.account.voided || (!r.account.launched && t0 >= r.account.commitEndTs.toNumber());
      tables.push(await build(r.publicKey, r.account, r.account.launched ? prices.get(r.account.market.toBase58()) ?? null : null, pos, closed, net));
    }
    const rank: Record<string, number> = { open: 0, live: 1, ready: 2, calling: 3, settled: 4, refunded: 5, short: 6 };
    tables.sort((a, b) => rank[a.status] - rank[b.status] || b.commitEnd - a.commitEnd);
    listCache[net] = { at: Date.now(), data: tables };
    return tables;
  })().finally(() => delete listInflight[net]);
  return listInflight[net]!;
}

/** One table by its numeric id. Always reads fresh. */
export async function getTable(id: string, net: NetworkId = "devnet"): Promise<Table | null> {
  if (!/^\d{1,20}$/.test(id)) return null;
  const vid = BigInt(id);
  if ((vid & BigInt(0xffff)) !== BigInt(TABLE_TAG)) return null;
  const { client } = await chain(net);
  const pda = client.betVaultPda(vid);
  const v = await client.fetchBetVault(pda);
  if (!v) return null;
  const [prices, pos] = await Promise.all([pricesFor([v], net), positions(net, pda)]);
  const table = await build(pda, v, v.launched ? prices.get(v.market.toBase58()) ?? null : null, pos, true, net);
  const lc = listCache[net];
  if (lc) lc.data = lc.data.map((t) => (t.id === table.id ? table : t));
  return table;
}
