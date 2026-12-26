"use client";

import { useRef, type ReactNode } from "react";
import { FINE_POINTER, gsap, useGSAP, whenMotion } from "@/lib/gsap";
import { liquid } from "@/lib/liquid";

/** Holds a project's two images. The pointer tilts the frame and melts the first image into the second. */
export function LiquidMedia({ children, frame }: { children: ReactNode; frame: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    whenMotion(() => {
      const el = ref.current!, tilt = el.firstElementChild as HTMLElement, media = tilt.querySelector<HTMLElement>("[data-media]")!;
      const rx = gsap.quickTo(tilt, "rotationX", { duration: 0.7, ease: "power3.out" });
      const ry = gsap.quickTo(tilt, "rotationY", { duration: 0.7, ease: "power3.out" });
      const at = (e: PointerEvent) => { const r = media.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height] as const; };
      const enter = (e: PointerEvent) => { const [x, y] = at(e); liquid().enter(media, x, y); gsap.to(tilt, { scale: 0.975, duration: 0.7, ease: "power3.out" }); };
      const move = (e: PointerEvent) => { const [x, y] = at(e); liquid().move(x, y); ry((x - 0.5) * 9); rx((y - 0.5) * 7); };
      const leave = () => { liquid().leave(media); rx(0); ry(0); gsap.to(tilt, { scale: 1, duration: 0.9, ease: "elastic.out(1, 0.6)" }); };
      el.addEventListener("pointerenter", enter); el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
      return () => { el.removeEventListener("pointerenter", enter); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
    }, FINE_POINTER);
  }, { scope: ref });
  return (
    <div ref={ref} className={`[perspective:1100px] ${frame}`}>
      <div className="relative h-full overflow-hidden bg-cream"><div data-media className="absolute inset-0">{children}</div></div>
    </div>
  );
}
