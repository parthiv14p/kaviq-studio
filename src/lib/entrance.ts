"use client";

import { createStore } from "./store";

/** The turning headline covers the studio until it opens. `open` runs from 0 (closed) to 1 (gone). */
let open = 0, on = true, away = false;
export const setOpening = (v: number, active: boolean) => { open = v; on = active; };
/** Nothing of the studio can be seen yet, so it need not be drawn. */
export const studioHidden = () => on && open <= 0;
/** The headline still answers the pointer, and the studio behind it does not. */
export const headlineActive = () => on && open < 0.6;
/** A flight between rooms opens the headline at once, and it closes again only when the home page has arrived. */
export const setAway = (v: boolean) => { away = v; };
export const isAway = () => away;
/** The name being typed into the headline right now. */
export const typing = createStore("");
