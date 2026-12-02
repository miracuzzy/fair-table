import { connection } from "next/server";
import { mainnetConfig, topupEnabled } from "@/lib/server/env";

/** What the browser is allowed to know: which modes are on, public RPC, caps. No secrets. */
export async function GET() {
  // Read env at request time, never at build time.
  await connection();
  const m = mainnetConfig();
  return Response.json(
    {
      devnet: { topup: topupEnabled() },
      mainnet: m.enabled ? { enabled: true, rpc: m.browserRpc, genesisHash: m.genesisHash, caps: m.caps, testCluster: m.testCluster } : { enabled: false },
    },
    { headers: { "cache-control": "no-store" } },
  );
}
