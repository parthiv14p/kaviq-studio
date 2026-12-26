"use client";

import { createStore } from "./store";

/** The studio can fold up over the visitor's head. `scroll` follows the page and `held` a press; the larger one wins. Both run 0 to 1. */
export const fold = createStore({ scroll: 0, held: 0 });
export const setFold = (part: Partial<{ scroll: number; held: number }>) => { const f = fold.get(); if ((part.scroll ?? f.scroll) !== f.scroll || (part.held ?? f.held) !== f.held) fold.set({ ...f, ...part }); };
