import Link from "next/link";
import { Brand } from "./Brand";
import { WalletButton } from "./WalletButton";

export function Header() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
      <Brand />
      <nav className="flex items-center gap-2 sm:gap-4">
        <Link href="/how" className="hidden rounded-full px-3 py-2 text-sm text-muted transition-colors hover:text-text sm:inline-block">
          How it works
        </Link>
        <WalletButton />
      </nav>
    </header>
  );
}
