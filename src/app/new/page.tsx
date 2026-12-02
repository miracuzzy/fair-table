import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CreateTable } from "@/components/CreateTable";

export const metadata = { title: "Open a table · Fair Table" };

export default function NewTablePage() {
  return (
    <main>
      <Header />
      <CreateTable />
      <Footer />
    </main>
  );
}
