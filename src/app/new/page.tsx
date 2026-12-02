import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CreateLive } from "@/components/CreateLive";

export const metadata = { title: "Open a table · Fair Table" };

export default function NewTablePage() {
  return (
    <main>
      <Header />
      <CreateLive />
      <Footer />
    </main>
  );
}
