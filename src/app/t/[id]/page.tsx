import { Suspense } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TableScreen } from "@/components/TableScreen";

export default function TablePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main>
      <Header />
      <Suspense fallback={<div className="mx-auto mt-24 h-[60vh] max-w-6xl" />}>
        <TableScreen params={params} />
      </Suspense>
      <Footer />
    </main>
  );
}
