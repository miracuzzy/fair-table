"use client";
import Link from "next/link";
import { TableRow } from "./TableRow";
import { useLive } from "@/lib/client/useLive";
import { useNetwork } from "./providers/Network";
import type { Table } from "@/lib/types";

function Skeleton() {
  return (
    <section aria-label="Loading tables" aria-busy className="mt-16 sm:mt-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="h-5 w-28 rounded-full bg-sunk" />
        <div className="mt-2 h-10 w-64 rounded-xl bg-sunk" />
      </div>
      <div className="mt-6 flex gap-4 overflow-hidden px-5 pb-8 pt-2 sm:px-8 xl:px-[max(2rem,calc((100vw-72rem)/2+2rem))]">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[548px] w-[82vw] max-w-[340px] shrink-0 animate-pulse rounded-[28px] bg-surface ring-1 ring-line sm:w-[320px]" />
        ))}
      </div>
    </section>
  );
}

export function LiveTables() {
  const { net, q, config } = useNetwork();
  const { data, error, loading } = useLive<{ tables: Table[]; net?: string }>(config ? `/api/tables${q}` : null, 10000);
  if ((loading && !data) || (data?.net && data.net !== net)) return <Skeleton />;
  const tables = data?.tables ?? [];
  if (!tables.length)
    return (
      <section className="mx-auto mt-16 max-w-6xl px-5 sm:mt-24 sm:px-8">
        <div className="rounded-[28px] bg-surface p-8 text-center ring-1 ring-line">
          <h2 className="display text-2xl font-semibold text-ink">{error ? "Couldn't reach the tables" : "No tables yet"}</h2>
          <p className="mt-2 text-muted">{error ? "Solana devnet is slow right now. This retries on its own." : "Be the first to open one."}</p>
          <Link href={`/new${q}`} className="mt-5 inline-flex h-12 items-center rounded-2xl bg-accent px-5 font-semibold text-accent-ink">
            Open a table
          </Link>
        </div>
      </section>
    );
  return <TableRow kicker={net === "mainnet" ? "Real USDC, small limits" : "Pull up a chair"} title="Tables right now" tables={tables} />;
}
