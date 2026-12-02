import { listTables } from "@/lib/server/chain";
import { netFrom, safeError } from "@/lib/server/env";

export async function GET(req: Request) {
  const n = netFrom(req);
  if ("refused" in n) return n.refused;
  try {
    const tables = await listTables(n.net);
    return Response.json({ tables, net: n.net }, { headers: { "cache-control": "public, s-maxage=5, stale-while-revalidate=20" } });
  } catch (e) {
    return Response.json({ error: safeError(e) }, { status: 502 });
  }
}
