import Link from "next/link";
import { Brand } from "./Brand";
import { WalletButton } from "./WalletButton";

export function Header() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 pt-5 sm:px-8 sm:pt-7">
      <Brand />
      <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
        <Link href="/#how" className="hidden rounded-full px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-ink sm:inline-block">
          How it works
        </Link>
        <Link href="/new" className="hidden rounded-full px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-ink md:inline-block">
          Open a table
        </Link>
        <WalletButton />
      </nav>
    </header>
  );
}
