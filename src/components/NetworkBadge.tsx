"use client";
import { useEffect, useRef, useState } from "react";
import { useNetwork } from "./providers/Network";

function Pill({ mainnet, interactive }: { mainnet: boolean; interactive?: boolean }) {
  return (
    <span
      className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-xs font-semibold sm:px-2.5 ${
        mainnet ? "bg-no-soft text-no-ink ring-1 ring-no" : "bg-accent-soft text-accent-deep"
      }`}
    >
      {mainnet ? <span aria-hidden className="h-2 w-2 rounded-[2px] bg-no-ink" /> : <span aria-hidden className="h-2 w-2 rounded-full bg-accent" />}
      <span className="hidden sm:inline">{mainnet ? "Mainnet ·" : "Devnet ·"}</span>
      {mainnet ? "Real USDC" : "Play money"}
      {interactive && (
        <svg aria-hidden width="10" height="10" viewBox="0 0 10 10" className="-mr-0.5 hidden sm:block">
          <path d="M2.5 4l2.5 2.5L7.5 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}

/** Always-visible label for which money the app is using. Switchable only when the server enables mainnet. */
export function NetworkBadge() {
  const { net, mainnet, setNet, config } = useNetwork();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", off);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", off);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  // Until the server says which modes exist, hold the space without guessing.
  if (!config)
    return (
      <span aria-hidden className="invisible">
        <Pill mainnet={false} />
      </span>
    );

  if (!mainnet.enabled)
    return (
      <span role="status" aria-label="Network: Solana devnet, play money">
        <Pill mainnet={false} />
      </span>
    );

  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} aria-haspopup="true" aria-label={`Network: ${net === "mainnet" ? "Solana mainnet, real USDC" : "Solana devnet, play money"}. Change`} onClick={() => setOpen((o) => !o)} className="rounded-full">
        <Pill mainnet={net === "mainnet"} interactive />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-10 z-50 w-64 rounded-2xl bg-surface p-2 shadow-[var(--shadow-lift)] ring-1 ring-line">
          {(["devnet", "mainnet"] as const).map((n) => (
            <button
              key={n}
              type="button"
              role="menuitemradio"
              aria-checked={net === n}
              onClick={() => {
                setNet(n);
                setOpen(false);
              }}
              className={`flex w-full items-start gap-3 rounded-xl p-3 text-left hover:bg-sunk ${net === n ? "bg-sunk" : ""}`}
            >
              <span aria-hidden className={`mt-1.5 h-2.5 w-2.5 shrink-0 ${n === "mainnet" ? "rounded-[2px] bg-no-ink" : "rounded-full bg-accent"}`} />
              <span>
                <span className="block text-sm font-semibold text-ink">{n === "mainnet" ? "Real USDC" : "Play money"}</span>
                <span className="block text-xs text-muted">{n === "mainnet" ? `Solana mainnet. Small limits, real wallet only.` : "Solana devnet. Nothing has real value."}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
