import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LiveTables } from "@/components/LiveTables";
import { HeroTable } from "@/components/HeroTable";
import { PREVIEW_TABLES } from "@/lib/preview";
import { LiveStats } from "@/components/LiveStats";

const STEPS = [
  {
    t: "Open a table",
    d: "Write the question the way your group would argue it, choose who makes the call, and set a deadline.",
    icon: <path d="M5 12h14M12 5v14" />,
  },
  {
    t: "Take a side",
    d: "Everyone puts dollars behind Yes or No. The money on each side sets the odds, live, for everyone to see.",
    icon: <><circle cx="8" cy="12" r="3.5" /><rect x="13" y="8.5" width="7" height="7" rx="2" /></>,
  },
  {
    t: "Settle up",
    d: "When the call is made, the winning side splits the pot. If nobody calls it, everyone gets their money back.",
    icon: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  },
];

const WHY = [
  {
    t: "Order book",
    d: "Needs market makers quoting both sides. A table of six friends has none, so the book sits empty and nobody can trade.",
  },
  {
    t: "LMSR",
    d: "Someone has to fund the liquidity and can lose it. In a group pot, that someone is a friend taking the house side.",
  },
  {
    t: "Parimutuel",
    d: "Fair for the pot, but frozen once seats close. Nobody can change their mind or sell out as news comes in.",
  },
];

const PROMISES = [
  { t: "The pot sets the odds", d: "No bookmaker sets a price. Seats carry no fee; the only fee is 2% on slice trades, and half of it goes back into the pot." },
  { t: "No call, no loss", d: "If the deadline passes without a call, every seat is refunded in full." },
  { t: "Every move on the record", d: "Each seat, trade and payout links to a public receipt you can check." },
];

export default function Home() {
  return (
    <main>
      <Header />
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-10 sm:px-8 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-sm font-semibold text-ink shadow-[var(--shadow-soft)] ring-1 ring-line">
            <span aria-hidden className="h-2 w-2 rounded-full bg-accent" />
            Settle the argument
          </p>
          <h1 className="display mt-6 text-[3.2rem] font-semibold leading-[0.92] tracking-[-0.045em] text-ink sm:text-[5.2rem]">
            Put your money where your <span className="marker italic text-accent">mouth</span> is.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
            Open a table on the question your friends keep arguing about. Everyone backs a side, the pot sets the odds, and the winners split
            it. No call? Everyone gets their money back.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/new"
              className="inline-flex h-13 items-center gap-2 rounded-2xl bg-accent px-6 py-3.5 text-[16px] font-semibold text-accent-ink shadow-[0_12px_28px_-12px_rgba(75,58,232,0.8)] transition-transform hover:-translate-y-0.5"
            >
              Open a table
              <svg aria-hidden width="16" height="16" viewBox="0 0 16 16"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Link>
            <Link
              href="#tables"
              className="inline-flex h-13 items-center rounded-2xl bg-surface px-6 py-3.5 text-[16px] font-semibold text-ink shadow-[var(--shadow-soft)] ring-1 ring-line-strong transition-transform hover:-translate-y-0.5"
            >
              Find a seat
            </Link>
          </div>
        </div>
        <HeroTable t={PREVIEW_TABLES[0]} />
      </section>

      <LiveStats />

      <div id="tables" className="scroll-mt-6">
        <LiveTables />
      </div>

      <section id="how" className="mx-auto mt-10 max-w-6xl scroll-mt-6 px-5 sm:px-8">
        <p className="text-sm font-semibold text-accent">Three steps</p>
        <h2 className="display mt-1 text-3xl font-semibold text-ink sm:text-4xl">How a table works</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.t} className="rounded-[28px] bg-surface p-6 shadow-[var(--shadow-soft)] ring-1 ring-line">
              <div className="flex items-center justify-between">
                <span aria-hidden className="grid h-11 w-11 place-items-center rounded-2xl bg-accent-soft text-accent">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {s.icon}
                  </svg>
                </span>
                <span className="num display text-4xl font-semibold text-line-strong" aria-hidden>
                  {i + 1}
                </span>
              </div>
              <h3 className="display mt-5 text-2xl font-semibold text-ink">{s.t}</h3>
              <p className="mt-2 leading-relaxed text-muted">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="pm-amm" className="mx-auto mt-16 max-w-6xl scroll-mt-6 px-5 sm:px-8">
        <p className="text-sm font-semibold text-accent">Under the table</p>
        <h2 className="display mt-1 text-3xl font-semibold text-ink sm:text-4xl">Why this needs pm-AMM</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted">
          Each table is a pm-AMM bet vault on Solana. Seats go into a parimutuel pot; when the table starts, part of that pot seeds a pm-AMM market, so
          everyone can keep trading Yes and No slices until the deadline. Here is why the usual designs don&apos;t fit a group pot.
        </p>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {WHY.map((w) => (
            <li key={w.t} className="rounded-[28px] bg-surface p-6 shadow-[var(--shadow-soft)] ring-1 ring-line">
              <h3 className="display text-xl font-semibold text-ink">{w.t}</h3>
              <p className="mt-2 leading-relaxed text-muted">{w.d}</p>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-[28px] bg-accent-soft p-6 ring-1 ring-accent/20">
            <h3 className="display text-xl font-semibold text-ink">A winner never gets back less than their stake</h3>
            <p className="mt-2 leading-relaxed text-ink/80">
              The share of the pot that seeds the market is capped by the favourite&apos;s share of the stakes, so backing the side that wins always
              returns at least what you put in. Liquidity comes from the pot itself, not from a friend playing the house.
            </p>
          </div>
          <div className="rounded-[28px] bg-surface p-6 ring-1 ring-line">
            <h3 className="display text-xl font-semibold text-ink">The one fee, stated plainly</h3>
            <p className="mt-2 leading-relaxed text-muted">
              Taking a seat is free. Buying or selling slices costs 2%: 1% goes back into the table&apos;s pot and 1% goes to the pm-AMM protocol. If a
              table is called off, every seat is refunded, but a single side of slices is worth nothing; only matched Yes + No pairs pay $1.
            </p>
            <a href="https://predict-pm-amm.dev" target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-accent underline underline-offset-4">
              Read about pm-AMM
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-5 sm:px-8">
        <div className="grid gap-8 rounded-[32px] bg-ink p-8 text-white sm:p-10 md:grid-cols-3">
          {PROMISES.map((p) => (
            <div key={p.t}>
              <h3 className="display text-xl font-semibold">{p.t}</h3>
              <p className="mt-2 leading-relaxed text-white/80">{p.d}</p>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
