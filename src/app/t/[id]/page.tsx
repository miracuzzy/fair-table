import { Suspense } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TableScreen } from "@/components/TableScreen";

export default function TablePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main>
      <Header />
      <Suspense fallback={<div className="min-h-dvh" />}>
        <TableScreen params={params} />
        <Footer />
      </Suspense>
    </main>
  );
}
