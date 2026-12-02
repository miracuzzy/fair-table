import { Connection } from "@solana/web3.js";
import { DEVNET_WS, NETWORK, browserDevnetRpc, type NetworkId } from "../config";

const conns = new Map<string, Connection>();
const verified = new Map<string, Promise<boolean>>();

/** The browser's connection for a network. Devnet uses the public endpoint unless overridden. */
export function connection(net: NetworkId = "devnet", rpc?: string) {
  const url = net === "devnet" ? browserDevnetRpc() : rpc;
  if (!url) throw new Error("No RPC configured for this network");
  let c = conns.get(url);
  if (!c) {
    const viaProxy = net === "devnet" && url.endsWith("/api/rpc");
    c = new Connection(url, viaProxy ? { commitment: "confirmed", wsEndpoint: DEVNET_WS } : { commitment: "confirmed" });
    conns.set(url, c);
  }
  return c;
}

/** True only if the RPC answers with the expected genesis hash. Actions refuse to run otherwise. */
export function verifyNetwork(net: NetworkId, rpc?: string, expectedGenesis?: string) {
  const genesis = net === "devnet" ? NETWORK.genesisHash : expectedGenesis;
  if (!genesis) return Promise.resolve(false);
  const key = `${net}:${rpc ?? ""}:${genesis}`;
  let v = verified.get(key);
  if (!v) {
    v = connection(net, rpc)
      .getGenesisHash()
      .then((g) => g === genesis)
      .catch(() => {
        verified.delete(key);
        return false;
      });
    verified.set(key, v);
  }
  return v;
}
