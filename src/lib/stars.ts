"use client";

import { createStore } from "./store";

/** Five stars hidden around the studio. Which ones have been found is kept in the visitor's browser. */
const KEY = "kaviq-stars";
export const hiding = [
  { id: "court", stop: "court", room: "Courtyard", hint: "Look at the wall around the gate." },
  { id: "gallery", stop: "work-kora", room: "Gallery", hint: "Something is resting on top of a painting." },
  { id: "workshop", stop: "make-motion-graphics", room: "Workshop", hint: "It sits beside the swinging balls." },
  { id: "tower", stop: "tower", room: "Tower", hint: "Look down. It is on the floor." },
  { id: "stairs", stop: "step-4", room: "Stairs", hint: "On the last landing, look up into the arch." },
] as const;
export type StarId = (typeof hiding)[number]["id"];

export const found = createStore<readonly StarId[]>([]);
/** The star taken most recently in this visit, for the message on screen. */
export const latest = createStore<{ id: StarId; count: number; from?: [number, number] } | null>(null);
/** A star hidden in the room the visitor is standing in, if there is one left. */
export const near = createStore<StarId | null>(null);

export function startStars() {
  if (found.get().length) return;
  try { const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]"); if (Array.isArray(saved)) found.set(hiding.map((s) => s.id).filter((id) => saved.includes(id))); } catch {}
}
/** `from` is where on screen it was taken. */
export function takeStar(id: StarId, from?: [number, number]) {
  if (found.get().includes(id)) return;
  const next = [...found.get(), id]; found.set(next); latest.set({ id, count: next.length, from });
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
}
