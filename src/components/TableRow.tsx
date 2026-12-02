"use client";
import { useRef } from "react";
import { TableCard, type TableSummary } from "./TableCard";

export function TableRow({ tables, title }: { tables: TableSummary[]; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const nudge = (dir: number) => ref.current?.scrollBy({ left: dir * 360, behavior: "smooth" });
  return (
    <section aria-label={title} className="mt-14 sm:mt-20">
      <div className="mx-auto flex max-w-6xl items-end justify-between px-5 sm:px-8">
        <h2 className="display text-3xl text-text sm:text-4xl">{title}</h2>
        <div className="hidden gap-2 sm:flex">
          {[-1, 1].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => nudge(d)}
              aria-label={d < 0 ? "Previous tables" : "Next tables"}
              className="grid h-11 w-11 place-items-center rounded-full border border-line-strong text-text transition-colors hover:border-accent/60"
            >
              <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" style={{ transform: d < 0 ? "scaleX(-1)" : undefined }}>
                <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <div
        ref={ref}
        className="snap-row mt-6 flex gap-4 overflow-x-auto px-5 pb-4 sm:px-8 xl:px-[max(2rem,calc((100vw-72rem)/2+2rem))]"
      >
        {tables.map((t) => (
          <TableCard key={t.id} t={t} />
        ))}
      </div>
    </section>
  );
}
