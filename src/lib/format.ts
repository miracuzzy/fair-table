/** Raw 6-decimal mock dollars to a number of dollars. */
export function toDollars(raw: number | bigint | { toString(): string }): number {
  return Number(raw.toString()) / 1_000_000;
}

const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function usd(n: number, cents = false): string {
  return (cents || (n > 0 && n < 10 && !Number.isInteger(n)) ? usd2 : usd0).format(n);
}

export function pct(p: number): string {
  return `${Math.round(p * 100)}%`;
}

export function shortAddr(a: string): string {
  return `${a.slice(0, 4)}…${a.slice(-4)}`;
}

export function timeLeft(secs: number): string {
  if (secs <= 0) return "ended";
  const d = Math.floor(secs / 86400);
  const h = Math.floor((secs % 86400) / 3600);
  const m = Math.floor((secs % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m`;
  return `${secs}s`;
}
