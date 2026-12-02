"use client";
import { useId, useMemo, useState } from "react";
import { TableCard, type TableSummary } from "./TableCard";
import { LIMITS } from "@/lib/config";
import { usd } from "@/lib/format";

const SEAT_WINDOWS = [
  { label: "2 min", secs: 120 },
  { label: "10 min", secs: 600 },
  { label: "1 hour", secs: 3600 },
  { label: "1 day", secs: 86400 },
  { label: "3 days", secs: 3 * 86400 },
];
const CALL_WINDOWS = [
  { label: "10 min later", secs: 600 },
  { label: "1 day later", secs: 86400 },
  { label: "1 week later", secs: 7 * 86400 },
];
const MINIMUMS = [10, 25, 50, 100];
const IDEAS = ["Will it rain at the picnic on Saturday?", "Will our team make the finals?", "Will the movie hit $1B?"];

export type CreateInput = {
  question: string;
  seatSecs: number;
  callSecs: number;
  minTotal: number;
  caller: "me" | "someone";
  callerAddress: string;
  privateTable: boolean;
  allowlist: string[];
};

function Choice<T extends string | number>({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`num h-11 rounded-xl px-4 text-sm font-semibold transition-all ${
            value === o.value ? "bg-ink text-white shadow-[var(--shadow-soft)]" : "bg-surface text-ink ring-1 ring-line-strong hover:ring-ink/40"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[28px] bg-surface p-6 shadow-[var(--shadow-soft)] ring-1 ring-line">
      <div className="flex items-start gap-4">
        <span aria-hidden className="num display grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent-soft text-base font-semibold text-accent-deep">
          {n}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="display text-xl font-semibold text-ink">{title}</h2>
          {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
          <div className="mt-4">{children}</div>
        </div>
      </div>
    </section>
  );
}

export function CreateTable({
  onCreate,
  busy = false,
  status,
  minimums = MINIMUMS,
  capNote,
}: {
  onCreate?: (i: CreateInput) => void;
  busy?: boolean;
  status?: React.ReactNode;
  minimums?: number[];
  capNote?: string;
}) {
  const qid = useId();
  const aid = useId();
  const [question, setQuestion] = useState("Will ETH close the week above $4,000?");
  const [seatSecs, setSeatSecs] = useState(3600);
  const [callSecs, setCallSecs] = useState(86400);
  const [pickedMin, setMinTotal] = useState(25);
  const minTotal = minimums.includes(pickedMin) ? pickedMin : minimums[0];
  const [caller, setCaller] = useState<"me" | "someone">("me");
  const [callerAddress, setCallerAddress] = useState("");
  const [privateTable, setPrivate] = useState(false);
  const [friends, setFriends] = useState("");
  const lid = useId();
  const allowlist = friends.split(/[\s,]+/).map((x) => x.trim()).filter(Boolean);
  const bytes = new TextEncoder().encode(question).length;
  const tooLong = bytes > LIMITS.questionBytes;
  const ready =
    question.trim().length > 3 && !tooLong && (caller === "me" || callerAddress.length >= 32) && (!privateTable || (allowlist.length > 0 && allowlist.length <= LIMITS.maxSeats));

  const preview: TableSummary = useMemo(
    () => ({ id: "preview", question: question || "Your question goes here", status: "open", yes: 0, no: 0, seats: [], secondsLeft: seatSecs }),
    [question, seatSecs],
  );

  return (
    <section className="mx-auto max-w-6xl px-5 pt-8 sm:px-8 lg:pt-14">
      <p className="text-sm font-semibold text-accent">New table</p>
      <h1 className="display mt-1 text-[2.4rem] font-semibold leading-[1] tracking-[-0.04em] text-ink sm:text-6xl">Open a table</h1>
      <p className="mt-3 max-w-xl text-lg text-muted">Ask a yes or no question, set the timing, and share the link. It takes about a minute.</p>
      {capNote && <p className="mt-4 max-w-xl rounded-2xl bg-no-soft px-4 py-3 text-sm font-medium text-no-ink">{capNote}</p>}

      <form
        className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12"
        onSubmit={(e) => {
          e.preventDefault();
          if (ready) onCreate?.({ question: question.trim(), seatSecs, callSecs, minTotal, caller, callerAddress, privateTable, allowlist });
        }}
      >
        <div className="min-w-0 space-y-5">
          <Step n={1} title="What's the question?" hint="Keep it to something that will be clearly Yes or No by the deadline.">
            <label htmlFor={qid} className="sr-only">
              Question
            </label>
            <textarea
              id={qid}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              rows={2}
              aria-describedby={`${qid}-count`}
              aria-invalid={tooLong}
              className="display w-full resize-none rounded-2xl bg-sunk px-4 py-3.5 text-xl font-semibold leading-snug text-ink outline-none ring-1 ring-line-strong placeholder:text-faint focus-visible:ring-2 focus-visible:ring-accent"
              placeholder="Will it rain at the picnic on Saturday?"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                {IDEAS.map((i) => (
                  <button key={i} type="button" onClick={() => setQuestion(i)} className="rounded-full bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent-deep hover:bg-[#e0dcff]">
                    {i}
                  </button>
                ))}
              </div>
              <span id={`${qid}-count`} className={`num text-xs font-medium ${tooLong ? "text-no-ink" : "text-muted"}`}>
                {bytes}/{LIMITS.questionBytes}
                {tooLong ? " · a little too long" : ""}
              </span>
            </div>
          </Step>

          <Step n={2} title="When do seats close?" hint="After this, nobody new can sit down and the pot is locked in.">
            <Choice name="Seats close in" value={seatSecs} onChange={setSeatSecs} options={SEAT_WINDOWS.map((o) => ({ label: o.label, value: o.secs }))} />
          </Step>

          <Step n={3} title="When is it called?" hint="The deadline for making the call. If nobody calls it by then, everyone is refunded.">
            <Choice name="Called by" value={callSecs} onChange={setCallSecs} options={CALL_WINDOWS.map((o) => ({ label: o.label, value: o.secs }))} />
          </Step>

          <Step n={4} title="Who makes the call?">
            <Choice
              name="Who makes the call"
              value={caller}
              onChange={setCaller}
              options={[
                { label: "I will", value: "me" as const },
                { label: "Someone else", value: "someone" as const },
              ]}
            />
            {caller === "someone" && (
              <div className="mt-4">
                <label htmlFor={aid} className="text-sm font-semibold text-ink">
                  Their wallet address
                </label>
                <input
                  id={aid}
                  value={callerAddress}
                  onChange={(e) => setCallerAddress(e.target.value.trim())}
                  className="num mt-2 h-12 w-full rounded-xl bg-sunk px-4 font-mono text-sm text-ink outline-none ring-1 ring-line-strong focus-visible:ring-2 focus-visible:ring-accent"
                  placeholder="Paste a Solana address"
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
            )}
          </Step>

          <Step n={5} title="Smallest pot" hint="If less than this comes in before seats close, everyone is refunded.">
            <Choice name="Smallest pot" value={minTotal} onChange={setMinTotal} options={minimums.map((m) => ({ label: usd(m), value: m }))} />
            <label className="mt-5 flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-sunk px-4 py-3.5">
              <span>
                <span className="block text-sm font-semibold text-ink">Friends only</span>
                <span className="block text-sm text-muted">Only up to {LIMITS.maxSeats} wallets you add can sit down.</span>
              </span>
              <input type="checkbox" checked={privateTable} onChange={(e) => setPrivate(e.target.checked)} className="peer sr-only" />
              <span aria-hidden className="relative h-7 w-12 shrink-0 rounded-full bg-void transition-colors peer-checked:bg-accent peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5" />
            </label>
            {privateTable && (
              <div className="mt-4">
                <label htmlFor={lid} className="text-sm font-semibold text-ink">
                  Wallets allowed to sit down
                </label>
                <textarea
                  id={lid}
                  value={friends}
                  onChange={(e) => setFriends(e.target.value)}
                  rows={3}
                  placeholder="One address per line, up to 8"
                  spellCheck={false}
                  className="mt-2 w-full rounded-xl bg-sunk px-4 py-3 font-mono text-xs text-ink outline-none ring-1 ring-line-strong focus-visible:ring-2 focus-visible:ring-accent"
                />
                <p className="num mt-1 text-xs text-muted">{allowlist.length}/{LIMITS.maxSeats} added. Add your own address too if you want a seat.</p>
              </div>
            )}
          </Step>
        </div>

        <aside className="h-fit min-w-0 space-y-4 lg:sticky lg:top-8">
          <p className="text-sm font-semibold text-muted">Preview</p>
          <div className="[&>*]:w-full [&>*]:max-w-none">
            <TableCard t={preview} interactive={false} />
          </div>
          <dl className="space-y-2 rounded-2xl bg-surface p-4 text-sm ring-1 ring-line">
            <div className="flex justify-between"><dt className="text-muted">Seats close</dt><dd className="font-semibold text-ink">in {SEAT_WINDOWS.find((o) => o.secs === seatSecs)?.label}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Called by</dt><dd className="font-semibold text-ink">{CALL_WINDOWS.find((o) => o.secs === callSecs)?.label}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Smallest pot</dt><dd className="num font-semibold text-ink">{usd(minTotal)}</dd></div>
          </dl>
          <button
            type="submit"
            disabled={!ready || busy}
            className="h-14 w-full rounded-2xl bg-accent text-[16px] font-semibold text-accent-ink shadow-[0_12px_28px_-12px_rgba(75,58,232,0.8)] transition-transform enabled:hover:-translate-y-0.5 disabled:bg-void"
          >
            {busy ? "Opening…" : "Open table"}
          </button>
          {status ?? <p className="text-center text-xs text-muted">Opening a table takes one signature. Play money only.</p>}
        </aside>
      </form>
    </section>
  );
}
