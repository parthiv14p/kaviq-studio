"use client";

import { gsap } from "@/lib/gsap";

/** What the loading screen waits for, and the moment it opens. */
const tasks = new Set<Promise<unknown>>();
let done = 0, open = false, openedAt = 0;

/** Ask the loading screen to wait for something. Failures count as finished, so nothing can block the page. */
export function waitFor(task: Promise<unknown>) {
  if (open || tasks.has(task)) return;
  tasks.add(task); const end = () => { done++; }; task.then(end, end);
}
export const loaded = () => (tasks.size ? done / tasks.size : 1);
/** The film is on screen, so heavier work may start. */
let show = () => {}; export const showing = new Promise<void>((r) => { show = r; });
export const filmShows = () => show();
/** Milliseconds since the page was revealed, or 0 before that. */
export const openFor = () => (open ? performance.now() - openedAt : 0);
/** Every entrance on the page waits until the loading screen opens. Nearly stopped, not paused: looping tweens break inside a paused parent. */
export const holdPage = () => { if (!open) gsap.globalTimeline.timeScale(0.0001); };
export function openPage() { if (open) return; open = true; openedAt = performance.now(); gsap.globalTimeline.timeScale(1); }
