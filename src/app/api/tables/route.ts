import { listTables } from "@/lib/server/chain";

export async function GET() {
  try {
    const tables = await listTables();
    return Response.json({ tables }, { headers: { "cache-control": "public, s-maxage=5, stale-while-revalidate=20" } });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Could not reach Solana devnet" }, { status: 502 });
  }
}
