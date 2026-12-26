"use client";

import { createStore } from "./store";

/** The hour in the studio, 0 to 24. It starts at the visitor's own time and the dial in the header moves it. Null until known. */
const KEY = "kaviq-hour";
export const sky = createStore<number | null>(null);

export function startSky() {
  if (sky.get() !== null) return;
  let h = NaN; try { h = parseFloat(sessionStorage.getItem(KEY) ?? ""); } catch {}
  const d = new Date(); sky.set(h >= 0 && h <= 24 ? h : Math.round((d.getHours() + d.getMinutes() / 60) * 4) / 4);
}
export function setHour(h: number, keep = true) { sky.set(h); if (keep) try { sessionStorage.setItem(KEY, String(h)); } catch {} }

const ramp = (v: number) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };
/** 0 in daylight, 1 after dark, passing between them at dawn and dusk. */
export const nightAt = (h: number | null) => (h === null ? 0 : 1 - ramp((h - 5.5) / 1.5) * (1 - ramp((h - 17.75) / 1.25)));
export const clock = (h: number) => { const m = Math.round((h % 1) * 60), n = Math.floor(h) % 24; return `${n % 12 || 12}:${String(m).padStart(2, "0")} ${n < 12 ? "am" : "pm"}`; };
