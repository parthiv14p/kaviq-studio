"use client";

import { useSyncExternalStore } from "react";

/**
 * The visitor's own brand name. Typed into the opening screen or carried by a link such as
 * /?for=Acme, it runs through the threads, the ride, the playground and the brief.
 */
const KEY = "kaviq-brand";
export const MAX_NAME = 16;
const listeners = new Set<() => void>();
let name: string | null = null;

export const tidyName = (s: string) => s.replace(/[^\p{L}\p{M}\p{N} &'’.+-]/gu, "").replace(/\s+/g, " ").trimStart().slice(0, MAX_NAME);

export function brandName() {
  if (name === null) {
    try { name = tidyName(new URLSearchParams(location.search).get("for") ?? sessionStorage.getItem(KEY) ?? "").trim(); } catch { name = ""; }
    if (!/[\p{L}\p{N}]/u.test(name)) name = "";
    if (name) try { sessionStorage.setItem(KEY, name); } catch {}
  }
  return name;
}
export function setBrandName(value: string) {
  name = tidyName(value).trim();
  if (!/[\p{L}\p{N}]/u.test(name)) name = "";
  try { if (name) sessionStorage.setItem(KEY, name); else sessionStorage.removeItem(KEY); } catch {}
  listeners.forEach((f) => f());
  return name;
}
export const onBrand = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const useBrand = () => useSyncExternalStore(onBrand, brandName, () => "");
