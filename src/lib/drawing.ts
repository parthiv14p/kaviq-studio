"use client";

import { createStore } from "./store";

/** What the visitor drew on the stairs: strokes of points in pad units, x right and y down. It stays in this page and is never sent. */
export type Stroke = [number, number][];
export const drawing = createStore<Stroke[]>([]);
/** The same drawing with the line that is still under the pen, so the first landing builds along. Null between lines. */
export const sketching = createStore<Stroke[] | null>(null);
export const MAX_STROKES = 14, MAX_POINTS = 90;

const ring = (cx: number, cy: number, rx: number, ry: number, from = 0, to = 1, n = 26): Stroke => Array.from({ length: n }, (_, i) => { const a = (from + ((to - from) * i) / (n - 1)) * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
/** For anyone who would rather watch than draw: a cup, a cat and a rocket. */
export const examples: Stroke[][] = [[ring(150, 92, 58, 13), [[92, 96], [97, 140], [116, 172], [150, 180], [184, 172], [203, 140], [208, 96]], ring(212, 124, 24, 22, -0.22, 0.27, 16), [[132, 62], [124, 48], [138, 34], [130, 18]], [[164, 62], [156, 48], [170, 34], [162, 18]]],
  [[[92, 118], [84, 40], [118, 66], [150, 60], [182, 66], [216, 40], [208, 118], [190, 152], [150, 166], [110, 152], [92, 118]], ring(126, 104, 8, 10, 0, 1, 12), ring(174, 104, 8, 10, 0, 1, 12), [[143, 126], [157, 126], [150, 134], [143, 126]], [[106, 132], [66, 126]], [[108, 142], [70, 152]], [[194, 132], [234, 126]], [[192, 142], [230, 152]]],
  [[[150, 16], [126, 52], [118, 96], [124, 138], [176, 138], [182, 96], [174, 52], [150, 16]], ring(150, 78, 14, 14, 0, 1, 18), [[120, 104], [88, 146], [124, 138]], [[180, 104], [212, 146], [176, 138]], [[136, 144], [130, 172]], [[150, 144], [150, 188]], [[164, 144], [170, 172]]],
];
