"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/** Live hh:mm for an IANA time zone. Empty during the server render. */
export function useClock(tz: string) {
  const [t, setT] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit" });
    const tick = () => setT(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, [tz]);
  return t;
}

/** Hours between two time zones right now (b minus a). */
export function tzOffsetHours(a: string, b: string) {
  const off = (tz: string) => {
    const d = new Date();
    const s = d.toLocaleString("en-US", { timeZone: tz });
    return (new Date(s).getTime() - new Date(d.toLocaleString("en-US", { timeZone: "UTC" })).getTime()) / 36e5;
  };
  return Math.round(off(b) - off(a));
}

const noop = () => () => {};

/** A value that only exists in the browser (time zones, the year). `server` is used for the prerender. */
export function useClientValue<T extends string | number | boolean | null>(get: () => T, server: T): T {
  return useSyncExternalStore(noop, get, () => server);
}
