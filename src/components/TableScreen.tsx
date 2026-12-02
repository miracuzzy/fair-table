"use client";
import { use, useState } from "react";
import { RoundTable } from "./RoundTable";
import { TugOfWar } from "./TugOfWar";
import { StatusChip } from "./StatusChip";
import { PREVIEW_TABLES } from "@/lib/preview";
import { timeLeft, usd } from "@/lib/format";

const AMOUNTS = [5, 10, 25, 50];

export function TableScreen({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = PREVIEW_TABLES.find((x) => x.id === id) ?? PREVIEW_TABLES[0];
  const [side, setSide] = useState<"yes" | "no">("yes");
  const [amount, setAmount] = useState(10);

  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-5 pt-10 sm:px-8 lg:grid-cols-[1fr_400px] lg:pt-16">
      <div>
        <StatusChip status={t.status} />
        <h1 className="display mt-5 text-4xl leading-[1.05] text-text sm:text-5xl">{t.question}</h1>
        <p className="mt-3 text-muted">Seats close in {timeLeft(t.secondsLeft)}. The table creator makes the call.</p>
        <div className="mt-10">
          <RoundTable pot={t.yes + t.no} seats={t.seats} size={340} />
        </div>
        <div className="mt-10">
          <TugOfWar yes={t.yes} no={t.no} />
        </div>
      </div>

      <aside className="h-fit rounded-[28px] border border-line bg-surface/80 p-6 lg:sticky lg:top-8">
        <h2 className="display text-2xl text-text">Take a seat</h2>
        <p className="mt-1 text-sm text-muted">Pick your side and how much you put behind it.</p>
        <div role="radiogroup" aria-label="Side" className="mt-5 grid grid-cols-2 gap-2 rounded-2xl bg-bg p-1.5">
          {(["yes", "no"] as const).map((s) => (
            <button
              key={s}
              role="radio"
              aria-checked={side === s}
              onClick={() => setSide(s)}
              className={`h-12 rounded-xl text-[15px] font-semibold transition-colors ${
                side === s ? (s === "yes" ? "bg-accent text-accent-ink" : "bg-bone text-accent-ink") : "text-muted hover:text-text"
              }`}
            >
              {s === "yes" ? "Yes" : "No"}
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {AMOUNTS.map((a) => (
            <button
              key={a}
              onClick={() => setAmount(a)}
              aria-pressed={amount === a}
              className={`num h-11 rounded-xl border text-sm font-semibold transition-colors ${
                amount === a ? "border-text text-text" : "border-line-strong text-muted hover:text-text"
              }`}
            >
              {usd(a)}
            </button>
          ))}
        </div>
        <div className="mt-5 flex items-baseline justify-between border-t border-line pt-4 text-sm">
          <span className="text-muted">If {side === "yes" ? "Yes" : "No"} wins, you get about</span>
          <span className="num display text-2xl text-text">
            {usd(((t.yes + t.no + amount) * amount) / ((side === "yes" ? t.yes : t.no) + amount), true)}
          </span>
        </div>
        <button className="mt-5 h-13 w-full rounded-full bg-accent py-3.5 text-[15px] font-semibold text-accent-ink transition-transform hover:-translate-y-0.5">
          Back {side === "yes" ? "Yes" : "No"} with {usd(amount)}
        </button>
        <p className="mt-3 text-center text-xs text-faint">If nobody makes the call, every stake is refunded.</p>
      </aside>
    </section>
  );
}
