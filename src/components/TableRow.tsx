"use client";
import { useRef } from "react";
import { TableCard, type TableSummary } from "./TableCard";

export function TableRow({ tables, title, kicker }: { tables: TableSummary[]; title: string; kicker?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const nudge = (dir: number) => ref.current?.scrollBy({ left: dir * 340, behavior: "smooth" });
  return (
    <section aria-label={title} className="mt-16 sm:mt-24">
      <div className="mx-auto flex max-w-6xl items-end justify-between gap-4 px-5 sm:px-8">
        <div>
          {kicker && <p className="text-sm font-semibold text-accent">{kicker}</p>}
          <h2 className="display mt-1 text-3xl font-semibold text-ink sm:text-4xl">{title}</h2>
        </div>
        <div className="hidden gap-2 sm:flex">
          {[-1, 1].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => nudge(d)}
              aria-label={d < 0 ? "Previous tables" : "Next tables"}
              className="grid h-11 w-11 place-items-center rounded-full bg-surface text-ink shadow-[var(--shadow-soft)] ring-1 ring-line-strong transition-transform hover:-translate-y-0.5"
            >
              <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" style={{ transform: d < 0 ? "scaleX(-1)" : undefined }}>
                <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <div
        ref={ref}
        tabIndex={-1}
        className="snap-row mt-6 flex gap-4 overflow-x-auto px-5 pb-8 pt-2 sm:px-8 xl:px-[max(2rem,calc((100vw-72rem)/2+2rem))]"
      >
        {tables.map((t) => (
          <TableCard key={t.id} t={t} />
        ))}
      </div>
    </section>
  );
}
