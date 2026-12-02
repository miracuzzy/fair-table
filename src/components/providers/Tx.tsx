"use client";
import { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { PmAmmClient } from "@pm-amm/sdk";
import { explorerTx } from "@/lib/config";
import { friendlyError } from "@/lib/client/errors";
import { verifyNetwork } from "@/lib/client/rpc";
import { useRpc } from "./Network";
import { useConsent } from "./Consent";
import { useFairWallet } from "./FairWallet";

type Toast = { id: number; label: string; state: "pending" | "done" | "error"; sigs: string[]; message?: string };
type Step = (client: PmAmmClient) => Promise<string | { signature: string } | void>;
type Ctx = { run: (label: string, ...steps: Step[]) => Promise<string[] | null>; busy: string | null };

const TxContext = createContext<Ctx | null>(null);

/** Runs wallet actions and shows each one with a link to its public receipt. */
export function TxProvider({ children }: { children: React.ReactNode }) {
  const { client, refresh } = useFairWallet();
  const { net, rpc, genesis } = useRpc();
  const consent = useConsent();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  const update = (id: number, patch: Partial<Toast>) => setToasts((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const run = useCallback<Ctx["run"]>(
    async (label, ...steps) => {
      const id = Date.now() + Math.random();
      setToasts((ts) => [{ id, label, state: "pending" as const, sigs: [] }, ...ts].slice(0, 4));
      setBusy(label);
      const sigs: string[] = [];
      try {
        if (net === "mainnet" && !(await consent.ensure())) throw new Error("Nothing was sent. Real-money actions need the warning accepted first.");
        if (!client) throw new Error(net === "mainnet" ? "Connect Phantom or Solflare first." : "Wallet is still loading. Try again in a second.");
        if (!(await verifyNetwork(net, rpc, genesis)))
          throw new Error(`Could not confirm the connection is Solana ${net === "mainnet" ? "mainnet" : "devnet"}, so nothing was sent.`);
        for (const step of steps) {
          const r = await step(client);
          const sig = typeof r === "string" ? r : r?.signature;
          if (sig) {
            sigs.push(sig);
            update(id, { sigs: [...sigs] });
          }
        }
        update(id, { state: "done", sigs });
        setTimeout(() => setToasts((ts) => ts.filter((t) => t.id !== id)), 12000);
        return sigs;
      } catch (e) {
        update(id, { state: "error", message: friendlyError(e), sigs });
        return null;
      } finally {
        setBusy(null);
        refresh();
      }
    },
    [client, refresh, net, rpc, genesis, consent],
  );

  return (
    <TxContext.Provider value={{ run, busy }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:left-auto sm:right-6 sm:items-end">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="pointer-events-auto w-full max-w-sm rounded-2xl bg-surface p-4 shadow-[var(--shadow-lift)] ring-1 ring-line"
            >
              <div className="flex items-start gap-3">
                <span aria-hidden className="mt-0.5">
                  {t.state === "pending" ? (
                    <span className="block h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
                  ) : t.state === "done" ? (
                    <svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="var(--accent)" /><path d="M4.8 8.2l2.1 2.1 4.3-4.4" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="var(--no-ink)" /><path d="M8 4.5v4.2M8 11.2v.3" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" /></svg>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">
                    {t.label}
                    {t.state === "pending" ? "…" : t.state === "done" ? " done" : " didn't go through"}
                  </p>
                  {t.message && <p className="mt-0.5 text-sm text-muted">{t.message}</p>}
                  {t.sigs.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-x-3">
                      {t.sigs.map((s, i) => (
                        <a key={s} href={explorerTx(s, net)} target="_blank" rel="noreferrer" className="text-sm font-semibold text-accent underline underline-offset-4">
                          View receipt{t.sigs.length > 1 ? ` ${i + 1}` : ""}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                {t.state !== "pending" && (
                  <button type="button" aria-label="Dismiss" onClick={() => setToasts((ts) => ts.filter((x) => x.id !== t.id))} className="-m-1 grid h-8 w-8 place-items-center rounded-full text-muted hover:text-ink">
                    <svg aria-hidden width="12" height="12" viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </TxContext.Provider>
  );
}

export function useTx() {
  const c = useContext(TxContext);
  if (!c) throw new Error("useTx outside provider");
  return c;
}
