import type { Caps } from "../config";
import { usd } from "../format";

/**
 * Real-money limits, checked while each transaction is being built (after a
 * fresh read of the table), not just in the UI. Devnet passes caps = null.
 * These are app-side limits: the on-chain program itself does not cap stakes.
 */
export class CapError extends Error {}

export function checkStake(caps: Caps | null, p: { amount: number; potNow: number; mineNow: number }) {
  if (!caps) return;
  if (!(p.amount > 0)) throw new CapError("Pick an amount first.");
  const mine = Math.max(0, caps.maxStake - p.mineNow);
  const pot = Math.max(0, caps.maxPot - p.potNow);
  if (p.mineNow + p.amount > caps.maxStake + 1e-9)
    throw new CapError(
      `Real-money seats are limited to ${usd(caps.maxStake)} per person per table. ` +
        (mine > 0.004 ? `You can add ${usd(mine, true)} more.` : "Your seat is already at the limit."),
    );
  if (p.potNow + p.amount > caps.maxPot + 1e-9)
    throw new CapError(
      `Real-money tables are limited to a ${usd(caps.maxPot)} pot. ` + (pot > 0.004 ? `This one has room for ${usd(pot, true)} more.` : "This one is full."),
    );
}

export function checkTrade(caps: Caps | null, amount: number) {
  if (!caps) return;
  if (amount > caps.maxTrade + 1e-9) throw new CapError(`Real-money trades are limited to ${usd(caps.maxTrade)} each.`);
}

export function checkCreate(caps: Caps | null, minTotal: number) {
  if (!caps) return;
  if (minTotal > caps.maxPot) throw new CapError(`The smallest pot can't be more than the ${usd(caps.maxPot)} real-money limit.`);
}

/** Amount choices that fit under a cap. */
export function capped(options: number[], max: number | null | undefined) {
  if (!max) return options;
  const ok = options.filter((o) => o <= max);
  return ok.length ? ok : [max];
}
