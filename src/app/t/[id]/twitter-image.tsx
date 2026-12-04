import { ImageResponse } from "next/og";
import { OG_SIZE, OgCard } from "@/lib/og/card";
import { getTable } from "@/lib/server/chain";
import { usd } from "@/lib/format";

export const alt = "A table on Fair Table";
export const size = OG_SIZE;
export const contentType = "image/png";

const STATE: Record<string, string> = {
  open: "Seats open",
  ready: "Seats closed",
  live: "Trading live",
  calling: "Waiting on the call",
  settled: "Settled",
  refunded: "Called off",
  short: "Called off",
};

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await getTable(id, "devnet").catch(() => null);
  if (!t)
    return new ImageResponse(<OgCard eyebrow="Fair Table" title="Settle the argument." footer="Open a table, take a side, and let the pot decide." />, size);
  const pot = t.status === "settled" && t.payoutPool ? t.payoutPool : t.yes + t.no;
  const seats = t.seats.length;
  const outcome = t.status === "settled" && t.winner ? ` · ${t.winner === "yes" ? "Yes" : "No"} won` : "";
  return new ImageResponse(
    <OgCard
      eyebrow={STATE[t.status] ?? "Fair Table"}
      title={t.question}
      yes={t.yes}
      no={t.no}
      footer={`${usd(pot)} pot · ${seats} ${seats === 1 ? "seat" : "seats"}${outcome} · Play money on Solana devnet`}
    />,
    size,
  );
}
