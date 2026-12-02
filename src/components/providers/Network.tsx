"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Caps, NetworkId } from "@/lib/config";

export type MainnetInfo = { enabled: true; rpc: string; genesisHash: string; caps: Caps; testCluster: boolean } | { enabled: false };
type AppConfig = { devnet: { topup: boolean }; mainnet: MainnetInfo };

type Ctx = {
  net: NetworkId;
  config: AppConfig | null;
  mainnet: MainnetInfo;
  caps: Caps | null;
  setNet: (n: NetworkId) => void;
  /** Query string to keep links on the current network. */
  q: string;
};

const NetworkContext = createContext<Ctx | null>(null);
const KEY = "fairtable.net";

/**
 * Which money the app is using. Always devnet play money unless the server says
 * mainnet mode is on AND the visitor chose it.
 */
export function NetworkProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [net, setNetState] = useState<NetworkId>("devnet");

  useEffect(() => {
    let alive = true;
    fetch("/api/config", { cache: "no-store" })
      .then((r) => r.json())
      .then((c: AppConfig) => {
        if (!alive) return;
        setConfig(c);
        if (!c.mainnet.enabled) {
          localStorage.removeItem(KEY);
          return;
        }
        const fromUrl = new URLSearchParams(window.location.search).get("net");
        const want = fromUrl === "mainnet" || (fromUrl === null && localStorage.getItem(KEY) === "mainnet") ? "mainnet" : "devnet";
        if (fromUrl !== null) localStorage.setItem(KEY, want);
        setNetState(want);
      })
      .catch(() => alive && setConfig({ devnet: { topup: false }, mainnet: { enabled: false } }));
    return () => {
      alive = false;
    };
  }, []);

  const setNet = useCallback(
    (n: NetworkId) => {
      const target: NetworkId = n === "mainnet" && config?.mainnet.enabled ? "mainnet" : "devnet";
      localStorage.setItem(KEY, target);
      setNetState(target);
      const url = new URL(window.location.href);
      if (target === "mainnet") url.searchParams.set("net", "mainnet");
      else url.searchParams.delete("net");
      window.history.replaceState(null, "", url.toString());
    },
    [config],
  );

  const mainnet: MainnetInfo = config?.mainnet ?? { enabled: false };
  const effective: NetworkId = net === "mainnet" && mainnet.enabled ? "mainnet" : "devnet";
  return (
    <NetworkContext.Provider
      value={{ net: effective, config, mainnet, caps: effective === "mainnet" && mainnet.enabled ? mainnet.caps : null, setNet, q: effective === "mainnet" ? "?net=mainnet" : "" }}
    >
      {children}
    </NetworkContext.Provider>
  );
}

export function useNetwork() {
  const c = useContext(NetworkContext);
  if (!c) throw new Error("useNetwork outside provider");
  return c;
}

/** The RPC the browser should use for the current network. */
export function useRpc(): { net: NetworkId; rpc?: string; genesis?: string } {
  const { net, mainnet } = useNetwork();
  if (net === "mainnet" && mainnet.enabled) return { net, rpc: mainnet.rpc, genesis: mainnet.genesisHash };
  return { net: "devnet" };
}
