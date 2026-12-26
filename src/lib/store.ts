"use client";

import { useSyncExternalStore } from "react";

/** A value shared by the pages and the studio behind them. `start` is what the server renders. */
export function createStore<V>(start: V) {
  let value = start; const listeners = new Set<() => void>();
  const get = () => value, on = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
  return { get, on, set: (v: V) => { value = v; listeners.forEach((f) => f()); }, use: () => useSyncExternalStore(on, get, () => start) };
}
