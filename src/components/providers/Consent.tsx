"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { MainnetWarning } from "../MainnetWarning";
import { useNetwork } from "./Network";

const KEY = "fairtable.mainnet-consent.v1";
type Ctx = { accepted: boolean; accept: () => void; ensure: () => Promise<boolean> };
const ConsentContext = createContext<Ctx | null>(null);

/** Real-money actions wait until the visitor has read and accepted the warning. */
export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const { caps } = useNetwork();
  const [accepted, setAccepted] = useState(false);
  const [asking, setAsking] = useState(false);
  const waiter = useRef<((ok: boolean) => void) | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setAccepted(localStorage.getItem(KEY) === "yes"), 0);
    return () => clearTimeout(t);
  }, []);
  const accept = useCallback(() => {
    localStorage.setItem(KEY, "yes");
    setAccepted(true);
  }, []);
  const ensure = useCallback(() => {
    if (localStorage.getItem(KEY) === "yes") return Promise.resolve(true);
    setAsking(true);
    return new Promise<boolean>((res) => (waiter.current = res));
  }, []);
  const close = (ok: boolean) => {
    setAsking(false);
    waiter.current?.(ok);
    waiter.current = null;
  };
  return (
    <ConsentContext.Provider value={{ accepted, accept, ensure }}>
      {children}
      {asking && (
        <div role="dialog" aria-modal="true" aria-labelledby="mainnet-warning-title" className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-ink/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl">
            <MainnetWarning
              caps={caps ?? undefined}
              onAccept={() => {
                accept();
                close(true);
              }}
              onCancel={() => close(false)}
            />
          </div>
        </div>
      )}
    </ConsentContext.Provider>
  );
}

export function useConsent() {
  const c = useContext(ConsentContext);
  if (!c) throw new Error("useConsent outside provider");
  return c;
}
