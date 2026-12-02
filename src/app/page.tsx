import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TableRow } from "@/components/TableRow";
import { RoundTable } from "@/components/RoundTable";
import { PREVIEW_TABLES } from "@/lib/preview";

const STEPS = [
  { n: "01", t: "Open a table", d: "Write the question the way your group would argue it, pick who makes the call, and set a deadline." },
  { n: "02", t: "Take a side", d: "Everyone puts dollars behind Yes or No. The money on each side sets the odds, live." },
  { n: "03", t: "Settle up", d: "When the call is made, the winning side splits the pot. If nobody calls it, everyone is refunded." },
];

export default function Home() {
  const hero = PREVIEW_TABLES[0];
  return (
    <main>
      <Header />
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-12 sm:px-8 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Settle the argument</p>
          <h1 className="display mt-4 text-[3.1rem] leading-[0.95] text-text sm:text-7xl">
            Put your money
            <br />
            where your <em className="italic text-accent" style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>mouth</em> is.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
            Open a table on the question your group keeps arguing about. Everyone backs a side, the pot sets the odds, and the winners
            split it. If nobody makes the call, everyone gets their money back.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/new"
              className="inline-flex h-12 items-center rounded-full bg-accent px-6 text-[15px] font-semibold text-accent-ink transition-transform hover:-translate-y-0.5"
            >
              Open a table
            </Link>
            <Link href="#tables" className="inline-flex h-12 items-center rounded-full border border-line-strong px-6 text-[15px] font-semibold text-text hover:border-text/40">
              Find a seat
            </Link>
          </div>
        </div>
        <div className="relative hidden lg:block">
          <RoundTable pot={hero.yes + hero.no} seats={hero.seats} size={420} />
        </div>
      </section>

      <div id="tables">
        <TableRow title="Open tables" tables={PREVIEW_TABLES} />
      </div>

      <section className="mx-auto mt-20 max-w-6xl px-5 sm:px-8">
        <h2 className="display text-3xl text-text sm:text-4xl">How a table works</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="rounded-3xl border border-line bg-surface/70 p-6">
              <span className="num font-mono text-xs text-accent">{s.n}</span>
              <h3 className="display mt-3 text-2xl text-text">{s.t}</h3>
              <p className="mt-2 leading-relaxed text-muted">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>
      <Footer />
    </main>
  );
}
