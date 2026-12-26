"use client";

import { setAway } from "@/lib/entrance";

/** A small bridge between the pages and the studio behind them. Safe to call before the studio exists. */
type Studio = { fly: (path: string) => Promise<void>; release: () => void; choose: (ids: string[]) => void; party: () => void; photograph: () => HTMLCanvasElement | null };
let studio: Studio | null = null, chosen: string[] = [];
export const connect = (s: Studio | null) => { studio = s; if (s) s.choose(chosen); };
/** Flies to another page's room. Resolves when it is time to swap the page; false if there is no studio. */
export const flyTo = (path: string) => { const f = studio?.fly(path) ?? null; if (f) setAway(true); return f; };
export const release = () => { setAway(false); studio?.release(); };
/** Puts the chosen services on the table on the roof. */
export const choose = (ids: string[]) => { chosen = ids; studio?.choose(ids); };
/** A square picture of the finished sculpture, or null without a drawing or a studio. */
export const photograph = () => studio?.photograph() ?? null;
/** Everything in the studio jumps for joy. */
export const party = () => studio?.party();
