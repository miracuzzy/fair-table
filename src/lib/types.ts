import type { TableStatus } from "@/components/StatusChip";

export type Side = "yes" | "no";
export type SeatInfo = { address: string; side: Side; amount: number };

/** One table as the app sees it. Dollars are plain numbers (mock USDC, 6 dp on chain). */
export type Table = {
  id: string;
  pda: string;
  question: string;
  status: TableStatus;
  yes: number;
  no: number;
  minTotal: number;
  seats: SeatInfo[];
  /** Addresses that have already collected (claim or refund). */
  collected: string[];
  secondsLeft: number;
  commitEnd: number;
  marketEnd: number;
  voidAt: number;
  authority: string;
  resolver: string;
  market: string | null;
  launched: boolean;
  settled: boolean;
  voided: boolean;
  winner: Side | null;
  payoutPool: number;
  /** Live Yes price 0..1 once trading; null before launch. */
  priceYes: number | null;
  marketResolved: boolean;
  /** What can happen next, by time and state (not by who is asking). */
  can: { stake: boolean; launch: boolean; trade: boolean; resolve: boolean; settle: boolean; void: boolean; refund: boolean; claim: boolean };
  updatedAt: number;
};
