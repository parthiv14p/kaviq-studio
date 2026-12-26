"use client";

import { brandName } from "./brand";
import { LOGO_STAR, LOGO_SWEEP, LOGO_WING } from "./logo";
import { photograph } from "./world/link";

/** Makes a poster of the visitor's finished sculpture and saves it as a picture. It is made in their browser and sent nowhere. */
export async function savePoster() {
  const shot = photograph(); if (!shot) return false;
  const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d")!;
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-anybody").trim() || "sans-serif", name = brandName() || "My idea";
  const say = (s: string, px: number, l: number, base: number, color: string, w = W) => { x.font = `800 ${px}px ${family}, sans-serif`; const k = Math.min(1, w / x.measureText(s).width); x.font = `800 ${px * k}px ${family}, sans-serif`; x.fillStyle = color; x.fillText(s, l, base); };
  x.fillStyle = "#f0ebd9"; x.fillRect(0, 0, W, H); x.drawImage(shot, 0, 96, W, W);
  x.fillStyle = "#172137"; x.fillRect(0, 1110, W, 240);
  say("FROM IDEA TO IMPACT.", 118, 60, 160, "#172137", 960); say(name.toUpperCase(), 104, 60, 1226, "#f0ebd9", 700); say("Drawn by me. Built by KAVIQ Studio.", 34, 60, 1290, "#a6aec0", 700);
  x.save(); x.translate(830, 1146); x.scale(190 / 1046, 190 / 1046); x.fillStyle = "#f0ebd9"; for (const d of [LOGO_WING, LOGO_SWEEP, LOGO_STAR]) x.fill(new Path2D(d)); x.restore();
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/png")); if (!blob) return false;
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "my-idea-by-kaviq.png"; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
  return true;
}
