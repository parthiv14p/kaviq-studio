"use client";

import { useEffect } from "react";
import { clock, nightAt, setHour, sky } from "@/lib/sky";

const W = 84, H = 40, LINE = 31;
const place = (h: number) => ({ x: 9 + (h / 24) * (W - 18), y: LINE - Math.sin(((h - 6) / 24) * Math.PI * 2) * (h >= 6 && h <= 18 ? 21 : 5) });
const path = Array.from({ length: 49 }, (_, i) => { const p = place(i / 2); return `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }).join("");

/** Drag the sun across the day, or on into the night. A plain range input underneath keeps it usable by keyboard and touch. */
export function SkyDial() {
  const set = sky.use(), h = set ?? 12, night = nightAt(h) > 0.5, { x, y } = place(h);
  useEffect(() => {
    // Text over the studio follows the light. Without the studio there is no sky, and the pictures stay in daylight.
    const root = document.documentElement, show = () => { root.dataset.sky = nightAt(sky.get()) > 0.5 ? "night" : "day"; };
    show(); const off = sky.on(show); return () => { off(); delete root.dataset.sky; };
  }, []);
  return (
    <div className="group/sky relative h-11 w-21 still:hidden" title="Drag to change the time of day">
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden className="absolute inset-0 size-full overflow-visible">
        <path d={path} className="fill-none stroke-current opacity-45" strokeWidth="1.4" /><path d={`M4 ${LINE}H${W - 4}`} className="stroke-current" strokeWidth="1.4" />
        <g transform={`translate(${x} ${y})`} className="transition-[scale] duration-300 group-hover/sky:scale-120">
          <circle r="6.5" className="fill-current" />
          {night && <circle r="5.4" cx="3" cy="-1.8" className="fill-(--bar)" />}
        </g>
      </svg>
      <input type="range" min={0} max={24} step={0.25} value={h} onChange={(e) => setHour(+e.target.value)} aria-label="Time of day in the studio" aria-valuetext={`${clock(h)}, ${night ? "night" : "day"}`} className="peer absolute inset-0 size-full cursor-grab opacity-0 active:cursor-grabbing" />
      <span aria-hidden className="pointer-events-none absolute inset-0 outline-offset-2 peer-focus-visible:outline-2" />
      <span aria-hidden className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 bg-navy px-2 py-0.5 text-sm font-semibold whitespace-nowrap text-cream opacity-0 transition-opacity duration-200 peer-hover:opacity-100 peer-focus-visible:opacity-100">{clock(h)}</span>
    </div>
  );
}
