import { getTable } from "@/lib/server/chain";
import { netFrom, safeError } from "@/lib/server/env";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const n = netFrom(req);
  if ("refused" in n) return n.refused;
  const { id } = await ctx.params;
  try {
    const table = await getTable(id, n.net);
    if (!table) return Response.json({ error: "No table with that id" }, { status: 404 });
    return Response.json({ table, net: n.net }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return Response.json({ error: safeError(e) }, { status: 502 });
  }
}
