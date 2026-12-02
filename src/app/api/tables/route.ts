import { listTables } from "@/lib/server/chain";
import { netFrom, safeError } from "@/lib/server/env";

export async function GET(req: Request) {
  const n = netFrom(req);
  if ("refused" in n) return n.refused;
  try {
    // Optional list-only hide (old demo or test tables). Direct links still work.
    const hidden = new Set((process.env.HIDDEN_TABLES ?? "").split(",").map((x) => x.trim()).filter(Boolean));
    const tables = (await listTables(n.net)).filter((t) => !hidden.has(t.id));
    return Response.json({ tables, net: n.net }, { headers: { "cache-control": "public, s-maxage=5, stale-while-revalidate=20" } });
  } catch (e) {
    return Response.json({ error: safeError(e) }, { status: 502 });
  }
}
