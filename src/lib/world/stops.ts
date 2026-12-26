import { projects } from "@/content/projects";
import { services } from "@/content/services";

/**
 * The studio is one long building along -z: courtyard, gallery, workshop, tower, stairs, roof.
 * A stop is a place to stand in it. Pages name stops with <Stop id>, and scrolling walks between them.
 */
export type V = [number, number, number];
export type Pose = { p: V; l: V; /** Where the guide star waits, and how tall it is. */ star: V; size: number; /** The star has left the lantern and sits in the mark. */ dock: number; /** Where the traveller stands. */ who: V; /** The same on tall screens, where the picture is narrow. */ near?: V };

export const LAY = {
  court: -1, gates: [-9, -93, -170], words: { works: -19, create: -104, purpose: -181, process: -222 },
  slab: (i: number) => ({ side: i % 2 ? 1 : -1, x: (i % 2 ? 1 : -1) * 3.6, z: -31 - Math.min(9, 54 / projects.length) * i, turn: (i % 2 ? -1 : 1) * 0.6 }),
  plinth: (i: number) => ({ side: i % 2 ? -1 : 1, x: (i % 2 ? -1 : 1) * 2.7, z: -114 - 8 * i }),
  tower: -202,
  landing: (k: number) => ({ side: k % 2 ? 1 : -1, x: (k % 2 ? 1 : -1) * 2.5, y: 2.2 * k, z: -238 - 11 * k }),
  roof: 8.8, table: -293, end: -317,
};
/** Star position on a standing logo of height h centred at y: measured from the mark itself. */
const docked = (h: number, y: number, z: number): Pick<Pose, "star" | "size" | "dock"> => ({ dock: 1, star: [0.526 * h, y + 0.413 * h, z], size: 0.162 * h });

/** The mark in the courtyard: its height and the height of its centre. */
export const MARK = { h: 4.5, y: 4.35 };
/** The opening of the courtyard gate: half its width, and the height where the curve begins. */
export const GATE = { r: 5.5, foot: 3.1 };

const word = (z: number, y = 0): Pose => ({ p: [0, y + 2.7, z + 13], l: [0, y + 2.1, z], star: [0, y + 5.9, z], size: 0.6, dock: 0, who: [4.2, y, z + 4.5], near: [0.7, y, z + 7.6] });

const list: Record<string, Pose> = {
  court: { p: [0, 3.6, 12], l: [0, 4.2, LAY.court], ...docked(MARK.h, MARK.y, LAY.court), who: [-2.3, 0, 3.4], near: [-1.1, 0, 4.4] },
  lost: { p: [-3, 1.5, 15], l: [0, 3.4, LAY.court], star: [3.6, 1.2, 5], size: 0.8, dock: 0, who: [0.4, 0, 8.6] },
  "word-works": word(LAY.words.works),
  hall: { p: [0, 4.4, -20.5], l: [0, 1.7, -42], star: [0, 4.4, -34], size: 0.7, dock: 0, who: [0.9, 0, -28.4] },
  "word-create": word(LAY.words.create),
  shop: { p: [0, 4.6, -105.5], l: [0, 1.4, -126], star: [0, 4.6, -118], size: 0.7, dock: 0, who: [0.4, 0, -112.6] },
  "word-purpose": word(LAY.words.purpose),
  tower: { p: [0, 1.9, -188.6], l: [0, 4.9, LAY.tower], ...docked(5, 5.6, LAY.tower), who: [1.5, 0, -194.8] },
  about: { p: [-6.2, 2, -194.5], l: [0, 5.3, LAY.tower], ...docked(5, 5.6, LAY.tower), who: [-0.6, 0, -199] },
  "word-process": word(LAY.words.process),
  table: { p: [0, 12, -286.4], l: [0, 10.1, LAY.table], star: [0, 13, -295], size: 0.55, dock: 0, who: [3.1, LAY.roof, LAY.table + 3.2], near: [1.5, LAY.roof, LAY.table + 3] },
  roof: { p: [0, 11.4, -301.5], l: [0, 14.2, LAY.end], ...docked(9, 14.6, LAY.end), who: [-2.3, LAY.roof, -313.4], near: [-1.1, LAY.roof, -311] },
  desk: { p: [6, 10.6, -297], l: [-1.6, 13.6, LAY.end], ...docked(9, 14.6, LAY.end), who: [0.8, LAY.roof, -306] },
};
// The wall after the last project is kept for the visitor.
[...projects.map((p) => p.slug), "next"].forEach((slug, i) => {
  const { x, z, turn, side } = LAY.slab(i), d = 7.2;
  list[`work-${slug}`] = { p: [x + Math.sin(turn) * d, 2.5, z + Math.cos(turn) * d], l: [x, 2.45, z], star: [x - side * 2.9, 4.9, z + 0.6], size: 0.5, dock: 0, who: [x + Math.cos(turn) * side * 1.95 + Math.sin(turn) * 1.1, 0, z - Math.sin(turn) * side * 1.95 + Math.cos(turn) * 1.1], near: [x + side * 0.45 + Math.sin(turn) * 1.9, 0, z + Math.cos(turn) * 1.9] };
});
services.forEach((s, i) => {
  const { x, z, side } = LAY.plinth(i);
  list[`make-${s.id}`] = { p: [-side * 0.7, 2.5, z + 6.4], l: [x, 1.95, z], star: [x - side * 1.9, 3.5, z], size: 0.42, dock: 0, who: [x + side * 1.95, 0, z + 1.1], near: [x + side * 1.15, 0, z + 1.75] };
});
for (let k = 0; k < 4; k++) {
  const { x, y, z, side } = LAY.landing(k);
  list[`step-${k + 1}`] = { p: [-side * 0.7, y + 2.6, z + 6.8], l: [x, y + 1.9, z], star: [x - side * 1.8, y + 3.6, z], size: 0.45, dock: 0, who: [x + side * 1.8, y, z + 1], near: [x + side * 1.1, y, z + 1.6] };
}
export const poses = list;
export const poseOf = (id: string | undefined) => list[id ?? "court"] ?? list.court;

/** The first stop of each page, so a flight knows where to land before the page exists. */
export function landing(path: string) {
  const slug = /^\/work\/([^/]+)/.exec(path)?.[1];
  if (slug) return list[`work-${slug}`] ? `work-${slug}` : "lost";
  return ({ "/": "court", "/work": "hall", "/services": "shop", "/about": "about", "/contact": "desk" } as Record<string, string>)[path] ?? "lost";
}
