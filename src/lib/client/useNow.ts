"use client";
import { useEffect, useState } from "react";

/** Current unix seconds, ticking once a second (null until mounted, to keep SSR stable). */
export function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const first = setTimeout(() => setNow(Math.floor(Date.now() / 1000)), 0);
    const id = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  return now;
}
