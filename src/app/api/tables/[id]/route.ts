import { getTable } from "@/lib/server/chain";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    const table = await getTable(id);
    if (!table) return Response.json({ error: "No table with that id" }, { status: 404 });
    return Response.json({ table }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Could not reach Solana devnet" }, { status: 502 });
  }
}
