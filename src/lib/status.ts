import type { TableStatus } from "@/components/StatusChip";
import type { TableState } from "@/components/RoundTable";

export function visualState(status: TableStatus): TableState {
  if (status === "refunded" || status === "short") return "refunded";
  if (status === "ready") return "open";
  return status;
}
