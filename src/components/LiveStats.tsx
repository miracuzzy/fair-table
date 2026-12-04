"use client";
import { useEffect, useState } from "react";
import { usd } from "@/lib/format";

type Stats = { tables: number; seats: number; staked: number; wallets: number };

/** Activity read straight from devnet. Space is reserved up front so nothing shifts when it loads. */
export function LiveStats() {
  const [s, setS] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: Stats) => live && setS(d))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);
  if (failed) return null;
  const items: [string, string | null][] = [
    ["Tables opened", s ? String(s.tables) : null],
    ["Seats taken", s ? String(s.seats) : null],
    ["Play money staked", s ? usd(s.staked) : null],
    ["Wallets", s ? String(s.wallets) : null],
  ];
  return (
    <section aria-label="Activity on devnet" className="mx-auto mt-12 max-w-6xl px-5 sm:px-8">
      <div className="rounded-[28px] bg-surface p-5 ring-1 ring-line sm:p-6">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          {items.map(([k, v]) => (
            <div key={k}>
              <dt className="text-sm text-muted">{k}</dt>
              <dd className="num display mt-1 h-9 text-3xl font-semibold text-ink">{v ?? <span className="inline-block h-7 w-16 rounded-lg bg-sunk align-middle" aria-hidden />}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-muted">
          Counted live from Solana devnet: every table this app has opened, including the builder&apos;s own demo and test tables. Play money only, so none of it has real value.
        </p>
      </div>
    </section>
  );
}
