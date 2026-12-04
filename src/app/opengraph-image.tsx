import { ImageResponse } from "next/og";
import { OG_SIZE, OgCard } from "@/lib/og/card";

export const alt = "Fair Table: put your money where your mouth is";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <OgCard
      eyebrow="Group pots on Solana"
      title="Put your money where your mouth is."
      yes={62}
      no={38}
      footer="Open a table, take a side, let the pot decide. No call, no loss."
    />,
    size,
  );
}
