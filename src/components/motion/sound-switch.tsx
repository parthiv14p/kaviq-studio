"use client";

import { useEffect, useSyncExternalStore } from "react";
import { gsap, motionOn } from "@/lib/gsap";
import { onSound, pluck, setSound, soundOn, travel } from "@/lib/sound";

const STRINGS = 22;

/** Turns the threads into strings: sweep the pointer to play them, scroll to raise the hum. */
export function SoundSwitch() {
  const on = useSyncExternalStore(onSound, soundOn, () => false);
  useEffect(() => {
    if (!on) return;
    let string = -1, y = scrollY, v = 0;
    const move = (e: PointerEvent) => {
      const next = Math.floor((e.clientX / innerWidth) * STRINGS);
      if (next !== string && string >= 0) pluck(next + (e.clientY < innerHeight / 2 ? 3 : 0), 0.15 + Math.min(0.6, Math.hypot(e.movementX, e.movementY) / 70), (e.clientX / innerWidth) * 2 - 1);
      string = next;
    };
    const press = (e: PointerEvent) => pluck(Math.floor((1 - e.clientY / innerHeight) * 11), 0.8, (e.clientX / innerWidth) * 2 - 1);
    const tick = () => { v += (Math.min(1, Math.abs(scrollY - y) / 70) - v) * 0.08; y = scrollY; travel(v); };
    const hide = () => { if (document.hidden) setSound(false); };
    window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("pointerdown", press, { passive: true }); document.addEventListener("visibilitychange", hide);
    if (motionOn()) gsap.ticker.add(tick);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", press); document.removeEventListener("visibilitychange", hide); gsap.ticker.remove(tick); };
  }, [on]);
  return (
    <button type="button" aria-pressed={on} onClick={() => setSound(!on)} className="group/snd inline-flex items-center gap-2.5 py-2 text-base font-medium">
      <span className="max-xl:sr-only">Sound</span>
      <svg viewBox="0 0 24 20" aria-hidden className="h-5 w-6 stroke-current" strokeWidth="1.6">
        {[3, 7.5, 12, 16.5, 21].map((x, i) => <path key={x} d={`M${x} 2V18`} style={{ transformOrigin: `${x}px 10px`, animation: on ? `beat ${0.7 + i * 0.13}s ease-in-out ${-i * 0.21}s infinite` : "none", transform: on ? undefined : "scaleY(0.25)" }} />)}
      </svg>
    </button>
  );
}
