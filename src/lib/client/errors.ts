import { mapAnchorError } from "@pm-amm/sdk";

/** Turn chain and wallet errors into one plain sentence. */
export function friendlyError(e: unknown): string {
  const raw = e instanceof Error ? e.message : String(e);
  if (/user rejected|rejected the request|cancell?ed/i.test(raw)) return "You cancelled the request in your wallet.";
  if (/no record of a prior credit|insufficient lamports|insufficient funds for (fee|rent)/i.test(raw))
    return "This wallet needs a little test SOL to pay network fees.";
  const mapped = mapAnchorError(e);
  if (mapped) {
    const byName: Record<string, string> = {
      InsufficientBalance: "Not enough play money in this wallet.",
      SlippageExceeded: "The price moved before your trade landed. Try again.",
      NotOnAllowlist: "This table is friends only, and this wallet is not on the list.",
      InvalidDuration: "That deadline is too close. Pick a later one.",
      InvalidCommitDuration: "That seat window is not allowed. Pick another.",
      InvalidMarketDuration: "That deadline is not allowed. Pick another.",
      CommitPhaseClosed: "Seats have closed on this table.",
      CommitPhaseNotEnded: "Seats are still open. Try again after they close.",
      CommitTooSmall: "That amount is too small.",
      VaultBelowMinTotal: "Not enough money came in to start this table.",
      BetVaultInvalidOdds: "Both sides need at least one seat before the table can start.",
      BetVaultNotSettled: "The pot has not been settled yet.",
      BetVaultAlreadySettled: "This pot is already settled.",
      MarketNotExpired: "The deadline has not passed yet.",
      MarketAlreadyResolved: "This one has already been called.",
      VoidTooEarly: "It is too early to call this table off.",
      RefundNotAvailable: "Refunds are not open for this table.",
      AlreadyClaimed: "You already collected from this table.",
      Unauthorized: "Only the person making the call can do that.",
    };
    return byName[mapped.name] ?? mapped.msg ?? mapped.name.replace(/([a-z])([A-Z])/g, "$1 $2");
  }
  if (/0x1\b|custom program error: 0x1\b/.test(raw)) return "Not enough play money in this wallet.";
  if (/blockhash|timed? ?out|429|fetch failed|Too many requests/i.test(raw)) return "Solana devnet is busy right now. Give it a moment and try again.";
  return raw.length > 140 ? `${raw.slice(0, 140)}…` : raw;
}
