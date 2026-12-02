export type TableStatus = "open" | "live" | "calling" | "settled" | "refunded" | "short";

const COPY: Record<TableStatus, string> = {
  open: "Taking seats",
  live: "Live",
  calling: "Waiting on the call",
  settled: "Settled",
  refunded: "Refunded",
  short: "Didn't fill",
};

export function StatusChip({ status }: { status: TableStatus }) {
  const hot = status === "open" || status === "live";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${
        hot ? "border-accent/40 text-accent" : "border-line-strong text-muted"
      }`}
    >
      <span
        aria-hidden
        className={`h-1.5 w-1.5 rounded-full ${hot ? "bg-accent" : "bg-faint"} ${status === "live" ? "animate-pulse" : ""}`}
      />
      {COPY[status]}
    </span>
  );
}
