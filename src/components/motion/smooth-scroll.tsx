"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { ScrollTrigger, gsap, motionOn } from "@/lib/gsap";

type Scroll = { stop: () => void; start: () => void; to: (y: number) => void };
const Ctx = createContext<Scroll>({ stop() {}, start() {}, to() {} });
/** Lock and unlock page scrolling, e.g. behind the menu or the image viewer. */
export const useScroll = () => useContext(Ctx);

/** Mouse wheels report whole notches of 120; touchpads report a stream of small, uneven steps. */
const isNotch = (e: WheelEvent, dx: number) => {
  const d = Math.abs((e as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY ?? 0);
  return dx === 0 && (e.deltaMode === 1 || (d >= 120 && d % 120 === 0 && Math.abs(e.deltaY) >= 40));
};

export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenis = useRef<Lenis | null>(null);
  const wheel = useRef({ left: 0, at: 0, pace: 0 });
  const pathname = usePathname();

  useEffect(() => {
    if (!motionOn()) return;
      const w = wheel.current; w.left = 0;
      const l = new Lenis({
        autoRaf: false, lerp: 0.11, anchors: true,
        // The visitor has chosen motion here, which outranks the system setting Lenis would otherwise obey.
        respectReducedMotion: false,
        // A mouse wheel arrives in hard notches where a touchpad streams. Notches are pooled and poured out evenly.
        virtualScroll: ({ deltaX, deltaY, event }) => {
          if (!(event instanceof WheelEvent) || !isNotch(event, deltaX) || event.ctrlKey || event.shiftKey || l.isStopped || l.isLocked) return true;
          if (event.composedPath().some((n) => n instanceof HTMLElement && (n.tagName === "DIALOG" || n.hasAttribute("data-lenis-prevent")))) return true;
          if (event.cancelable) event.preventDefault();
          const now = performance.now(), gap = now - w.at; w.at = now;
          if (Math.sign(deltaY) !== Math.sign(w.left)) w.left = 0;
          // One slow notch is a nudge; a quick spin builds up speed.
          w.pace = gap < 160 ? Math.min(1, w.pace + 0.14) : 0;
          w.left += Math.sign(deltaY) * Math.max(100, Math.min(300, Math.abs(deltaY))) * (1.3 + w.pace * 0.9);
          return false;
        },
      });
      lenis.current = l;
      const tick = (t: number, delta: number) => {
        if (Math.abs(w.left) > 0.4 && !l.isStopped) {
          const step = w.left * (1 - Math.exp(-Math.min(50, delta) / 130));
          w.left -= step;
          l.scrollTo(l.targetScroll + step, { programmatic: false, lerp: 0.11 });
        }
        l.raf(t * 1000);
      };
      l.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      return () => { gsap.ticker.remove(tick); l.destroy(); lenis.current = null; };
  }, []);

  // Images and fonts settle after navigation; measure once they have.
  useEffect(() => {
    wheel.current.left = 0;
    lenis.current?.resize();
    const id = setTimeout(() => ScrollTrigger.refresh(), 350);
    return () => clearTimeout(id);
  }, [pathname]);

  const api = useMemo<Scroll>(() => ({
    stop() { wheel.current.left = 0; lenis.current?.stop(); document.documentElement.style.overflow = "hidden"; },
    start() { document.documentElement.style.overflow = ""; lenis.current?.start(); },
    to(y) { wheel.current.left = 0; if (lenis.current) lenis.current.scrollTo(y, { duration: 1.6 }); else window.scrollTo(0, y); },
  }), []);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
