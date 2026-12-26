"use client";

import { createStore } from "./store";

/** The small order app in the workshop. The page, the screen in the studio and the stacks under it all read this. */
export const items = ["Gift box", "Refill", "Starter", "Sample"] as const;
export const stages = ["New", "Making", "Done"] as const;
export type Order = { id: number; item: number; stage: number };
export type Board = { orders: Order[]; done: number[]; next: number };
/** Open orders the board has room for. */
export const ROOM = 8;

export const board = createStore<Board>({ orders: [{ id: 101, item: 0, stage: 2 }, { id: 102, item: 2, stage: 2 }, { id: 103, item: 1, stage: 1 }, { id: 104, item: 0, stage: 0 }, { id: 105, item: 3, stage: 0 }], done: [3, 2, 4, 1], next: 106 });
export const openOrders = (b: Board) => b.orders.filter((o) => o.stage < 2).length;

export function addOrder(item: number) {
  const b = board.get(); if (openOrders(b) >= ROOM) return false;
  board.set({ ...b, orders: [...b.orders, { id: b.next, item, stage: 0 }], next: b.next + 1 }); return true;
}
export function moveOrder(id: number, stage: number) {
  const b = board.get(), o = b.orders.find((x) => x.id === id); if (!o || o.stage === stage || o.stage === 2) return;
  const rest = b.orders.filter((x) => x.id !== id), moved = { ...o, stage };
  // Finished orders stay on the board until newer ones push them off.
  const kept = stage === 2 ? rest.filter((x) => x.stage === 2).slice(-3).map((x) => x.id) : null;
  board.set({ ...b, orders: [...(kept ? rest.filter((x) => x.stage < 2 || kept.includes(x.id)) : rest), moved], done: stage === 2 ? b.done.map((n, i) => (i === o.item ? n + 1 : n)) : b.done });
}
/** Moves the order that is furthest along by one step. What pressing the model in the studio does. */
export function nudgeOrder() {
  const b = board.get(), o = b.orders.find((x) => x.stage === 1) ?? b.orders.find((x) => x.stage === 0);
  if (o) moveOrder(o.id, o.stage + 1); else addOrder(b.next % items.length);
}

/** Rush hour: orders pour in and the app deals with every one. `left` counts down, `count` is how many were finished. */
export const rush = createStore<{ left: number; count: number }>({ left: 0, count: 0 });
export function startRush(onDone?: (item: number) => void) {
  if (rush.get().left) return;
  rush.set({ left: 36, count: 0 }); let n = 0;
  const id = setInterval(() => {
    const r = rush.get(), b = board.get(), total = b.done.reduce((x, y) => x + y, 0); n++;
    if (r.left > 2 && openOrders(b) < ROOM - 1) addOrder([0, 2, 1, 3, 2, 0, 1][n % 7]);
    // Oldest first, and never two steps in one beat, so each card can be followed.
    const ready = board.get().orders.filter((o) => o.stage < 2).sort((p, q) => q.stage - p.stage || p.id - q.id)[0];
    if (ready) moveOrder(ready.id, ready.stage + 1);
    const finished = board.get().done.reduce((x, y) => x + y, 0) - total; if (finished && ready) onDone?.(ready.item);
    rush.set({ left: r.left - 1, count: r.count + finished }); if (r.left <= 1) clearInterval(id);
  }, 200);
}
