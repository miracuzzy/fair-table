import { Connection } from "@solana/web3.js";
import { NETWORK, RPC_URL } from "../config";

let conn: Connection | null = null;
let verified: Promise<boolean> | null = null;

/** The browser's devnet connection. */
export function connection() {
  if (!conn) conn = new Connection(RPC_URL, { commitment: "confirmed" });
  return conn;
}

/** Resolves true only if the RPC really is devnet. Actions refuse to run otherwise. */
export function verifyDevnet() {
  if (!verified) {
    verified = connection()
      .getGenesisHash()
      .then((g) => g === NETWORK.genesisHash)
      .catch(() => {
        verified = null;
        return false;
      });
  }
  return verified;
}
