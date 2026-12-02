import { Suspense } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TableLive } from "@/components/TableLive";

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
