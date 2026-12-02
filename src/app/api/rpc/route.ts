import { devnetRpc } from "@/lib/server/env";

/**
 * Devnet-only JSON-RPC pass-through so browsers use the server's RPC without
 * ever seeing its key. Only the read and send methods the app needs are allowed.
 */
const ALLOWED = new Set([
  "getAccountInfo", "getBalance", "getBlockHeight", "getEpochInfo", "getFeeForMessage", "getGenesisHash", "getHealth",
  "getLatestBlockhash", "getMinimumBalanceForRentExemption", "getMultipleAccounts", "getProgramAccounts",
  "getRecentPrioritizationFees", "getSignatureStatuses", "getSignaturesForAddress", "getSlot", "getTokenAccountBalance",
  "getTokenAccountsByOwner", "getTransaction", "getVersion", "isBlockhashValid", "sendTransaction", "simulateTransaction",
]);
const MAX_BODY = 64 * 1024;
const PER_MIN = 300;
const hits = new Map<string, number[]>();

type Rpc = { method?: unknown; params?: unknown[] };

export async function POST(req: Request) {
  if (new URL(req.url).searchParams.get("net") === "mainnet") return Response.json({ error: "Devnet only" }, { status: 403 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const t = Date.now();
  const recent = (hits.get(ip) ?? []).filter((x) => t - x < 60_000);
  if (recent.length >= PER_MIN) return Response.json({ error: "Too many requests" }, { status: 429 });
  hits.set(ip, [...recent, t]);
  if (hits.size > 5000) hits.clear();

  const text = await req.text();
  if (text.length > MAX_BODY) return Response.json({ error: "Request too large" }, { status: 413 });
  let body: Rpc | Rpc[];
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "Bad JSON" }, { status: 400 });
  }
  const calls = Array.isArray(body) ? body : [body];
  if (calls.length === 0 || calls.length > 20) return Response.json({ error: "Bad batch" }, { status: 400 });
  for (const c of calls) {
    if (typeof c.method !== "string" || !ALLOWED.has(c.method)) return Response.json({ error: "Method not allowed" }, { status: 403 });
    // Unfiltered program scans are expensive; require filters.
    if (c.method === "getProgramAccounts") {
      const cfg = (c.params?.[1] ?? {}) as { filters?: unknown[] };
      if (!Array.isArray(cfg.filters) || cfg.filters.length === 0) return Response.json({ error: "Filters required" }, { status: 400 });
    }
  }
  try {
    const r = await fetch(devnetRpc(), { method: "POST", headers: { "content-type": "application/json" }, body: text, cache: "no-store" });
    return new Response(await r.text(), { status: r.status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "Could not reach Solana" }, { status: 502 });
  }
}
