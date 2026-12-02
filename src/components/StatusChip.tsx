export type TableStatus = "open" | "ready" | "live" | "calling" | "settled" | "refunded" | "short";

const COPY: Record<TableStatus, string> = {
  open: "Taking seats",
  ready: "Seats closed",
  live: "Live",
  calling: "Waiting on the call",
  settled: "Settled",
  refunded: "Called off",
  short: "Didn't fill",
};

export function StatusChip({ status }: { status: TableStatus }) {
  const hot = status === "open" || status === "live";
  const done = status === "settled";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        hot ? "bg-accent-soft text-accent-deep" : done ? "bg-ink text-white" : "bg-sunk text-muted"
      }`}
    >
      <span aria-hidden className="relative flex h-2 w-2">
        {status === "live" && <span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-60" />}
        <span className={`relative h-2 w-2 rounded-full ${hot ? "bg-accent" : done ? "bg-white" : "bg-void"}`} />
      </span>
      {COPY[status]}
    </span>
  );
}
