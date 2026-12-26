import * as T from "three";
import { items, type Board } from "@/lib/orders";
import type { Stroke } from "@/lib/drawing";
import { INK } from "./ink";

/** Live screens for the workshop: drawn on a canvas, shown on a model. */
type X = CanvasRenderingContext2D;
export function screen(w: number, h: number, scale = 1) {
  // Kept in ordinary memory and without mipmaps, because it is sent to the graphics card again and again.
  const c = document.createElement("canvas"); c.width = Math.round(w * scale); c.height = Math.round(h * scale); const x = c.getContext("2d", { willReadFrequently: true })!; x.scale(scale, scale);
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.generateMipmaps = false; map.minFilter = T.LinearFilter;
  return { x, map };
}
let family = "";
const face = (px: number, weight = 800) => { family ||= getComputedStyle(document.documentElement).getPropertyValue("--font-anybody").trim() || "sans-serif"; return `${weight} ${px}px ${family}, sans-serif`; };
const text = (x: X, s: string, px: number, l: number, t: number, color: string, weight = 800) => { x.font = face(px, weight); x.fillStyle = color; x.textBaseline = "top"; x.fillText(s, l, t); };
const rect = (x: X, color: string, l: number, t: number, w: number, h: number) => { x.fillStyle = color; x.fillRect(l, t, w, h); };
/** Largest size at which the words fit. */
const fit = (x: X, s: string, w: number, px: number) => { x.font = face(px); return Math.min(px, (px * w) / x.measureText(s).width); };

/** What the owner sees: finished orders, what sells, and what is still open. `bars` are the counts on their way to the real ones. */
export function drawBoard(x: X, b: Board, name: string, bars: number[]) {
  rect(x, INK.navy, 0, 0, 1024, 666);
  const title = name || "Today", total = Math.round(bars.reduce((p, q) => p + q, 0)), top = Math.max(6, ...bars);
  text(x, title, fit(x, title, 420, 46), 48, 40, INK.mist);
  text(x, String(total), 230, 38, 118, INK.cream); text(x, "orders finished", 34, 48, 356, INK.cream, 600);
  const open = [b.orders.filter((o) => o.stage === 0).length, b.orders.filter((o) => o.stage === 1).length];
  [["New", open[0]], ["Making", open[1]]].forEach(([s, n], i) => { const t = 456 + i * 78; text(x, s as string, 28, 48, t + 8, INK.mist, 600); for (let k = 0; k < (n as number); k++) rect(x, i ? INK.mist : INK.cream, 176 + k * 40, t, 30, 46); });
  bars.forEach((v, i) => { const l = 530 + i * 118, h = 24 + (v / top) * 400; rect(x, INK.surface, l, 60, 96, 470); rect(x, [INK.cream, INK.steel, INK.mist, INK.light][i], l, 530 - h, 96, h); x.textAlign = "center"; text(x, String(Math.round(v)), 34, l + 48, Math.max(70, 530 - h - 46), INK.cream); text(x, items[i], 25, l + 48, 552, INK.cream, 600); x.textAlign = "left"; });
}

/** The painting on the free wall in the gallery. */
export function drawWall(x: X, name: string, strokes: Stroke[]) {
  rect(x, INK.navy, 0, 0, 1000, 640); x.textAlign = "left";
  if (strokes.length) {
    const all = strokes.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys), k = Math.min(620 / Math.max(40, r - l), 380 / Math.max(40, b - t));
    x.save(); x.translate(500 - ((l + r) / 2) * k, 262 - ((t + b) / 2) * k); x.scale(k, k); x.lineWidth = 6.5; x.lineCap = x.lineJoin = "round"; x.strokeStyle = INK.cream; for (const s of strokes) { x.beginPath(); s.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); if (s.length === 1) x.lineTo(s[0][0] + 0.1, s[0][1]); x.stroke(); } x.restore();
    const line = name || "Your brand"; text(x, line, fit(x, line, 560, 64), 60, 530, INK.cream); x.textAlign = "right"; text(x, "is next.", 46, 940, 544, INK.mist); x.textAlign = "left"; return;
  }
  const line = name || "Your brand", big = fit(x, line, 880, 210); text(x, line, big, 60, 300 - big / 2 - 40, INK.cream); text(x, "is next.", 92, 60, 470, INK.mist);
}

const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** The page every stage agrees on. */
const L = { w: 1024, h: 666, art: { l: 588, t: 126, w: 376, h: 470, r: 188 } };
const archPath = (x: X, l: number, t: number, w: number, h: number) => { x.beginPath(); x.moveTo(l, t + h); x.lineTo(l, t + w / 2); x.arc(l + w / 2, t + w / 2, w / 2, Math.PI, 0); x.lineTo(l + w, t + h); x.closePath(); };

function sketch(x: X, k: number) {
  rect(x, INK.light, 0, 0, L.w, L.h);
  const line = (l: number, t: number, r: number, b: number) => [[l, t], [r, b]], loop = (l: number, t: number, w: number, h: number) => [[l, t], [l + w, t + 3], [l + w - 3, t + h], [l + 2, t + h - 2], [l, t - 4]];
  const a = L.art, bow = Array.from({ length: 25 }, (_, i) => { const g = Math.PI - (i / 24) * Math.PI; return [a.l + a.r + Math.cos(g) * a.r, a.t + a.r - Math.sin(g) * a.r]; });
  const zig = (l: number, t: number, w: number, h: number, n: number) => Array.from({ length: n }, (_, i) => [l + (w * i) / (n - 1), t + (i % 2 ? 0 : h)]);
  const strokes = [loop(14, 14, 994, 636), line(60, 92, 964, 88), zig(60, 44, 110, 26, 9), line(640, 60, 710, 58), line(750, 60, 820, 62), line(860, 60, 950, 58), zig(60, 170, 420, 84, 17), zig(62, 286, 340, 84, 13), line(62, 420, 470, 416), line(62, 450, 420, 454), loop(62, 510, 210, 64), line(96, 542, 226, 540),
    [[a.l, a.t + a.h], [a.l, a.t + a.r], ...bow, [a.l + a.w, a.t + a.h], [a.l, a.t + a.h]], Array.from({ length: 22 }, (_, i) => [776 + Math.cos(i / 3.3) * 62, 330 + Math.sin(i / 3.3) * 62]), line(590, 480, 962, 440)];
  x.strokeStyle = INK.navy; x.lineWidth = 5; x.lineCap = x.lineJoin = "round";
  strokes.forEach((s, j) => {
    const q = clamp(k * (strokes.length + 1) - j); if (!q) return; let long = 0; x.beginPath();
    s.forEach(([px, py], i) => { const wx = px + Math.sin(i * 7.3 + j) * 2.4, wy = py + Math.cos(i * 5.1 + j * 2) * 2.4; if (i) { x.lineTo(wx, wy); long += Math.hypot(px - s[i - 1][0], py - s[i - 1][1]) + 4; } else x.moveTo(wx, wy); });
    x.setLineDash(q < 1 ? [long * q, long * 2] : []); x.stroke();
  });
  x.setLineDash([]);
}
function wire(x: X) {
  rect(x, INK.cream, 0, 0, L.w, L.h); x.strokeStyle = INK.steel; x.lineWidth = 3;
  const slot = (l: number, t: number, w: number, h: number) => { rect(x, INK.mist, l, t, w, h); x.strokeRect(l, t, w, h); };
  slot(60, 44, 120, 30); [640, 750, 860].forEach((l) => slot(l, 50, 84, 18)); slot(60, 164, 450, 92); slot(60, 276, 370, 92); slot(60, 408, 410, 18); slot(60, 440, 350, 18); slot(60, 508, 214, 66);
  const a = L.art; x.fillStyle = INK.mist; archPath(x, a.l, a.t, a.w, a.h); x.fill(); x.stroke(); x.save(); x.clip(); x.beginPath(); x.moveTo(a.l, a.t); x.lineTo(a.l + a.w, a.t + a.h); x.moveTo(a.l + a.w, a.t); x.lineTo(a.l, a.t + a.h); x.stroke(); x.restore();
}
/** Three ways to art-direct the same page. Everything is placed on the 1024 by 666 sheet. */
type Look = { bg: string; ink: string; soft: string; panel: string; sun: string; waves: [string, string]; art: { l: number; t: number; w: number; h: number; arch: boolean }; head: [x: number, bottom: number, w: number, max: number]; tail: [x: number, y: number, size: number, color: string]; copy: [x: number, y: number]; button: [x: number, y: number]; middle?: boolean };
const LOOKS: Look[] = [
  { bg: INK.navy, ink: INK.cream, soft: INK.mist, panel: INK.cream, sun: INK.steel, waves: [INK.mist, INK.surface], art: { ...L.art, arch: true }, head: [58, 252, 490, 104], tail: [58, 272, 92, INK.mist], copy: [60, 404], button: [60, 508] },
  { bg: INK.cream, ink: INK.navy, soft: INK.steel, panel: INK.navy, sun: INK.cream, waves: [INK.steel, INK.mist], art: { l: 0, t: 330, w: 1024, h: 336, arch: false }, head: [54, 312, 916, 200], tail: [58, 366, 96, INK.cream], copy: [60, 484], button: [752, 540] },
  { bg: INK.mist, ink: INK.navy, soft: INK.surface, panel: INK.light, sun: INK.navy, waves: [INK.steel, INK.cream], art: { l: 392, t: 100, w: 240, h: 270, arch: true }, head: [512, 462, 620, 70], tail: [512, 470, 52, INK.surface], copy: [512, 536], button: [405, 586], middle: true },
];
export type Part = "ground" | "art" | "type" | "button";
/** One layer of the page on its own, or all of them on top of each other. */
export function drawPart(x: X, part: Part, look: number, name: string, live = 0, t = 0) {
  const o = LOOKS[look], a = o.art, brand = name || "Your brand", mid = o.middle;
  if (part === "ground") { rect(x, o.bg, 0, 0, L.w, L.h); text(x, brand, fit(x, brand, 300, 32), 60, 42, o.ink); ["Shop", "Story", "Visit"].forEach((s, i) => text(x, s, 22, 690 + i * 98, 48, o.ink, 600)); }
  if (part === "art") {
    x.save(); if (a.arch) archPath(x, a.l, a.t, a.w, a.h); else { x.beginPath(); x.rect(a.l, a.t, a.w, a.h); } x.fillStyle = o.panel; x.fill(); x.clip();
    const rise = live > 0 ? Math.sin(t * 0.7) * a.h * 0.07 : 0, r = Math.min(a.w * 0.225, a.h * 0.3); x.fillStyle = o.sun; x.beginPath(); x.arc(a.arch ? a.l + a.w / 2 : 640, a.t + a.h * 0.45 + rise, r, 0, 7); x.fill();
    o.waves.forEach((c, n) => { x.fillStyle = c; x.beginPath(); x.moveTo(a.l, a.t + a.h); for (let i = 0; i <= 24; i++) x.lineTo(a.l + (a.w * i) / 24, a.t + a.h * (n ? 0.86 : 0.74) + Math.sin(i / 4 + n * 2 + (live > 0 ? t * 0.6 : 0)) * a.h * 0.04); x.lineTo(a.l + a.w, a.t + a.h); x.fill(); });
    x.restore();
  }
  if (part === "type") {
    if (mid) x.textAlign = "center"; const [hx, hb, hw, hm] = o.head, big = fit(x, brand, hw, hm); text(x, brand, big, hx, hb - big, o.ink); text(x, "is open.", o.tail[2], o.tail[0], o.tail[1], o.tail[3]);
    const lines = mid ? ["Made slowly, sold honestly, and ready when you are."] : ["Made slowly, sold honestly,", "and ready when you are."]; lines.forEach((s, i) => text(x, s, 25, o.copy[0], o.copy[1] + i * 34, look === 1 ? INK.cream : o.ink, 500)); x.textAlign = "left";
  }
  if (part === "button") { const [l, b] = o.button, down = live > 0 && Math.sin(t * 1.5) > 0.86 ? 4 : 0, on = look === 1 ? INK.cream : o.ink; rect(x, on, l, b + down, 214, 66); text(x, "Shop now", 30, l + 32, b + 17 + down, on === INK.navy ? INK.cream : INK.navy); }
}
function page(x: X, look: number, name: string, live: number, t: number) {
  for (const p of ["ground", "art", "type", "button"] as const) drawPart(x, p, look, name, live, t);
  if (live > 0) {
    const [bx, by] = LOOKS[look].button, g = clamp(live * 2 - 0.3), px = 420 + (bx + 160 - 420) * g, py = 640 + (by + 44 - 640) * g;
    x.fillStyle = INK.light; x.strokeStyle = INK.navy; x.lineWidth = 3; x.beginPath(); [[0, 0], [0, 40], [10, 31], [18, 48], [26, 44], [18, 28], [31, 27]].forEach(([dx, dy], i) => (i ? x.lineTo(px + dx, py + dy) : x.moveTo(px + dx, py + dy))); x.closePath(); x.fill(); x.stroke();
  }
}
/** The website at build progress k, with each stage wiping over the one before. */
export function drawSite(x: X, k: number, t: number, name: string, look: number) {
  const s = clamp(k) * 4, i = Math.min(3, Math.floor(s)), f = i === 3 ? s - 3 : s - i;
  const layer = (n: number, p: number) => { if (n === 0) sketch(x, p); else if (n === 1) wire(x); else page(x, look, name, n === 3 ? p : 0, t); };
  const wipe = i && i < 3 ? clamp(f / 0.45) : 1;
  if (wipe < 1) { layer(i - 1, 1); x.save(); x.beginPath(); x.rect(0, 0, L.w * wipe, L.h); x.clip(); }
  layer(i, i ? Math.max(0.001, f) : f * 1.25);
  if (wipe < 1) { x.restore(); rect(x, INK.navy, L.w * wipe - 4, 0, 8, L.h); }
}
export function drawPhone(x: X, name: string, look: number) {
  const brand = name || "Your brand", o = LOOKS[look], on = o.bg === INK.navy ? INK.cream : INK.navy;
  rect(x, o.bg, 0, 0, 300, 645); text(x, brand, fit(x, brand, 190, 22), 24, 28, o.ink); for (const y of [32, 41]) rect(x, o.ink, 246, y, 30, 3);
  if (o.art.arch) archPath(x, 40, 84, 220, 262); else { x.beginPath(); x.rect(0, 84, 300, 262); } x.save(); x.fillStyle = o.panel; x.fill(); x.clip(); x.fillStyle = o.sun; x.beginPath(); x.arc(150, 210, 48, 0, 7); x.fill(); rect(x, o.waves[0], 0, 286, 300, 70); x.restore();
  const big = Math.min(fit(x, brand, 250, 52), 52); text(x, brand, big, 24, 428 - big, o.ink); text(x, "is open.", 46, 24, 436, o.soft); text(x, "Ready when you are.", 20, 24, 504, o.ink, 500); rect(x, on, 24, 556, 252, 58); text(x, "Shop now", 26, 92, 571, on === INK.navy ? INK.cream : INK.navy);
}
