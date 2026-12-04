import { connection } from "next/server";
import { listTables } from "@/lib/server/chain";
import { safeError } from "@/lib/server/env";

export type Stats = { tables: number; seats: number; staked: number; wallets: number; at: number };
let cache: Stats | null = null;

/**
 * Activity totals read from devnet: every table this app has opened (found by its on-chain tag),
 * the seats in them, the dollars staked and the distinct wallets. Cached for a minute.
 */
export async function GET() {
  await connection();
  try {
    if (!cache || Date.now() - cache.at > 60_000) {
      const tables = await listTables("devnet");
      const wallets = new Set<string>();
      let seats = 0;
      let staked = 0;
      for (const t of tables) {
        for (const s of t.seats) {
          seats++;
          staked += s.amount;
          wallets.add(s.address);
        }
      }
      cache = { tables: tables.length, seats, staked: Math.round(staked), wallets: wallets.size, at: Date.now() };
    }
    return Response.json(cache, { headers: { "cache-control": "public, s-maxage=60, stale-while-revalidate=300" } });
  } catch (e) {
    return Response.json({ error: safeError(e) }, { status: 502 });
  }
}
