import { Suspense } from "react";
import type { Metadata } from "next";
import { getTable } from "@/lib/server/chain";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TableLive } from "@/components/TableLive";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const t = await getTable(id, "devnet").catch(() => null);
  if (!t) return { title: "A table" };
  const description = `Take a side: Yes or No. ${t.seats.length} ${t.seats.length === 1 ? "seat" : "seats"} so far. Play money on Solana devnet; no call means everyone is refunded.`;
  return {
    title: t.question,
    description,
    openGraph: { title: t.question, description, url: `/t/${id}` },
    twitter: { card: "summary_large_image", title: t.question, description },
  };
}

export default function TablePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main>
      <Header />
      <Suspense fallback={<div className="min-h-dvh" />}>
        <TableLive params={params} />
        <Footer />
      </Suspense>
    </main>
  );
}
