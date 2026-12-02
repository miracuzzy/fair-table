"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useFairWallet } from "./providers/FairWallet";
import { NETWORK, explorerAccount, explorerTx } from "@/lib/config";
import { shortAddr, usd } from "@/lib/format";
import { connection } from "@/lib/client/rpc";
import { useNetwork } from "./providers/Network";

type Note = { text: string; sig?: string; tone: "ok" | "warn" };

export function WalletButton() {
  const w = useFairWallet();
  const { net, config } = useNetwork();
  const main = net === "mainnet";
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState<Note | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const topup = { enabled: !main && !!config?.devnet.topup };
  const [showKey, setShowKey] = useState(false);
  const [importing, setImporting] = useState("");
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  async function getPlayMoney() {
    if (!w.publicKey || main) return;
    setBusy("faucet");
    setNote(null);
    try {
      const r = await fetch(NETWORK.faucetUrl, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ wallet: w.publicKey.toBase58(), role: "player" }) });
      const b = await r.json().catch(() => ({}));
      if (r.status === 429 || /hour|rate|wait|already/i.test(b.error ?? "")) throw new Error("You can top up play money once an hour.");
      if (!r.ok || !b.signature) throw new Error("The play-money tap is busy. Try again in a minute.");
      await connection().confirmTransaction(b.signature, "confirmed");
      setNote({ text: `Added ${usd(Number(b.amount) || 1000)} in play money.`, sig: b.signature, tone: "ok" });
      w.refresh();
    } catch (e) {
      setNote({ text: e instanceof Error ? e.message : String(e), tone: "warn" });
    } finally {
      setBusy(null);
    }
  }
  async function getSol() {
    if (!w.publicKey || main) return;
    setBusy("sol");
    setNote(null);
    try {
      const r = await fetch("/api/topup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ wallet: w.publicKey.toBase58() }) });
      const b = await r.json();
      if (!r.ok) throw new Error(b.error);
      setNote({ text: "Added a little test SOL for fees.", sig: b.signature, tone: "ok" });
      w.refresh();
    } catch (e) {
      setNote({ text: e instanceof Error ? e.message : String(e), tone: "warn" });
    } finally {
      setBusy(null);
    }
  }

  const addr = w.publicKey?.toBase58();
  const label = w.balances ? usd(w.balances.usdc, true) : w.publicKey ? "…" : main ? "Connect wallet" : "Connect";

  return (
    <div ref={ref} className="relative">
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-10 min-w-[6rem] sm:min-w-[8.5rem] items-center gap-2 rounded-full bg-ink pl-1.5 pr-3 sm:pr-4 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition-transform hover:-translate-y-0.5"
      >
        <span aria-hidden className="relative grid h-7 w-7 place-items-center rounded-full bg-white/15">
          <svg width="14" height="14" viewBox="0 0 16 16">
            <rect x="1.5" y="3.5" width="13" height="10" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M10.5 8.5h1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          {w.needsSol && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-ink bg-no" />}
        </span>
        <span className="num">{label}</span>
        <span className="sr-only">, open wallet</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Wallet"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2.5rem))] origin-top-right rounded-3xl bg-surface p-5 text-ink shadow-[var(--shadow-lift)] ring-1 ring-line"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-muted">{main ? `${w.extensionName ?? "Wallet"} · real USDC` : w.kind === "burner" ? "Play wallet in this browser" : w.extensionName ?? "Wallet"}</p>
              {addr && (
                <a href={explorerAccount(addr, net)} target="_blank" rel="noreferrer" className="text-sm font-semibold text-accent underline underline-offset-4">
                  Explorer
                </a>
              )}
            </div>
            {addr ? (
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(addr);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="num mt-1 font-mono text-sm text-ink hover:text-accent"
              >
                {shortAddr(addr)} <span className="font-sans text-muted">{copied ? "copied" : "copy"}</span>
              </button>
            ) : (
              <p className="mt-1 text-sm text-muted">{main ? "Connect Phantom or Solflare to use real USDC." : "Not connected yet."}</p>
            )}

            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-2xl bg-sunk p-3">
                <p className="text-xs font-medium text-muted">{main ? "USDC" : "Play money"}</p>
                <p className="num display mt-1 text-xl font-semibold">{w.balances ? usd(w.balances.usdc, true) : "–"}</p>
              </div>
              <div className="rounded-2xl bg-sunk p-3">
                <p className="text-xs font-medium text-muted">{main ? "SOL for fees" : "Test SOL for fees"}</p>
                <p className={`num display mt-1 text-xl font-semibold ${w.needsSol ? "text-no-ink" : ""}`}>{w.balances ? w.balances.sol.toFixed(3) : "–"}</p>
              </div>
            </div>

            {!main && (
            <button
              type="button"
              disabled={!w.publicKey || busy === "faucet"}
              onClick={getPlayMoney}
              className="mt-3 h-11 w-full rounded-xl bg-accent text-sm font-semibold text-accent-ink transition-transform hover:-translate-y-0.5 disabled:opacity-80"
            >
              {busy === "faucet" ? "Adding…" : "Get $1,000 in play money"}
            </button>
            )}
            {main && w.needsSol && (
              <p className="mt-3 rounded-2xl bg-no-soft p-3 text-sm leading-relaxed text-no-ink">This wallet needs a little SOL for network fees.</p>
            )}
            {!main && w.needsSol &&
              (topup.enabled ? (
                <button type="button" disabled={busy === "sol"} onClick={getSol} className="mt-2 h-11 w-full rounded-xl bg-surface text-sm font-semibold text-ink ring-1 ring-line-strong">
                  {busy === "sol" ? "Adding…" : "Get test SOL for fees"}
                </button>
              ) : (
                <p className="mt-3 rounded-2xl bg-no-soft p-3 text-sm leading-relaxed text-no-ink">
                  Taking a seat needs a little test SOL for network fees. Copy your address and get some free at{" "}
                  <a href="https://faucet.solana.com" target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-2">
                    faucet.solana.com
                  </a>
                  , or switch to Phantom or Solflare.
                </p>
              ))}
            {note && (
              <p className={`mt-3 text-sm ${note.tone === "ok" ? "text-ink" : "text-no-ink"}`}>
                {note.text}{" "}
                {note.sig && (
                  <a href={explorerTx(note.sig, net)} target="_blank" rel="noreferrer" className="font-semibold text-accent underline underline-offset-4">
                    View receipt
                  </a>
                )}
              </p>
            )}

            <div className="mt-5 border-t border-line pt-4">
              <p className="text-xs font-semibold text-muted">{main ? "Connect a wallet" : "Switch wallet"}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {!main && (
                  <button type="button" aria-pressed={w.kind === "burner"} onClick={w.useBurner} className={`h-9 rounded-full px-3 text-sm font-semibold ${w.kind === "burner" ? "bg-ink text-white" : "ring-1 ring-line-strong"}`}>
                    This browser
                  </button>
                )}
                {w.extensions.map((x) => (
                  <button
                    key={x.adapter.name}
                    type="button"
                    aria-pressed={w.extensionName === x.adapter.name}
                    onClick={() => (x.readyState === "Installed" || x.readyState === "Loadable" ? w.useExtension(x.adapter.name) : window.open(x.adapter.url, "_blank"))}
                    className={`h-9 rounded-full px-3 text-sm font-semibold ${w.extensionName === x.adapter.name ? "bg-ink text-white" : "ring-1 ring-line-strong"}`}
                  >
                    {x.adapter.name}
                    {x.readyState === "Installed" || x.readyState === "Loadable" ? "" : " (get)"}
                  </button>
                ))}
              </div>
            </div>

            {!main && w.kind === "burner" && (
              <details className="mt-4 text-sm">
                <summary className="cursor-pointer font-semibold text-muted hover:text-ink">Move this wallet</summary>
                <p className="mt-2 text-muted">The play wallet lives only in this browser. Copy its key to use it elsewhere, or paste one in.</p>
                {showKey ? (
                  <p className="mt-2 break-all rounded-xl bg-sunk p-3 font-mono text-xs text-ink">{w.exportKey()}</p>
                ) : (
                  <button type="button" onClick={() => setShowKey(true)} className="mt-2 font-semibold text-accent underline underline-offset-4">
                    Show key
                  </button>
                )}
                <label className="mt-3 block font-semibold text-ink" htmlFor="import-key">
                  Paste a key
                </label>
                <div className="mt-1 flex gap-2">
                  <input id="import-key" value={importing} onChange={(e) => setImporting(e.target.value)} autoComplete="off" spellCheck={false} className="h-10 min-w-0 flex-1 rounded-xl bg-sunk px-3 font-mono text-xs ring-1 ring-line-strong" />
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        w.importKey(importing);
                        setImporting("");
                        setNote({ text: "Wallet switched.", tone: "ok" });
                      } catch {
                        setNote({ text: "That key doesn't look right.", tone: "warn" });
                      }
                    }}
                    className="h-10 rounded-xl bg-ink px-3 font-semibold text-white"
                  >
                    Use
                  </button>
                </div>
              </details>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
