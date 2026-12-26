"use client";

import { createStore } from "./store";

/** How far the website in the workshop has been built, from a blank sheet at 0 to live at 1. */
export const build = createStore(1);
/** The art direction the visitor picked for it. Each one is drawn in src/lib/world/screens.ts. */
export const looks = ["Arch", "Loud", "Quiet"] as const;
export const look = createStore(0);
