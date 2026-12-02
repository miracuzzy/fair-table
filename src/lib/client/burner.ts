import { Keypair, Transaction, VersionedTransaction } from "@solana/web3.js";
import bs58 from "bs58";

/**
 * A play-money wallet that lives only in this browser (localStorage), so anyone
 * can take a seat in one tap. Devnet only: never put anything of value in it.
 */
const KEY = "fairtable.burner";

export function loadOrCreateBurner(): Keypair {
  const saved = localStorage.getItem(KEY);
  if (saved) {
    try {
      return Keypair.fromSecretKey(bs58.decode(saved));
    } catch {
      /* replaced below */
    }
  }
  const kp = Keypair.generate();
  localStorage.setItem(KEY, bs58.encode(kp.secretKey));
  return kp;
}

export function exportBurner(): string | null {
  return localStorage.getItem(KEY);
}

export function importBurner(secret: string): Keypair {
  const kp = Keypair.fromSecretKey(bs58.decode(secret.trim()));
  localStorage.setItem(KEY, bs58.encode(kp.secretKey));
  return kp;
}

export function resetBurner(): Keypair {
  localStorage.removeItem(KEY);
  return loadOrCreateBurner();
}

export function keypairSigner(kp: Keypair) {
  const sign = <T extends Transaction | VersionedTransaction>(tx: T): T => {
    if (tx instanceof VersionedTransaction) tx.sign([kp]);
    else tx.partialSign(kp);
    return tx;
  };
  return {
    publicKey: kp.publicKey,
    signTransaction: async <T extends Transaction | VersionedTransaction>(tx: T) => sign(tx),
    signAllTransactions: async <T extends Transaction | VersionedTransaction>(txs: T[]) => txs.map(sign),
  };
}
