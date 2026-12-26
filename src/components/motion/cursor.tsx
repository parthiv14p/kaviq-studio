"use client";

import { useRef } from "react";
import { FINE_POINTER, gsap, useGSAP, whenMotion } from "@/lib/gsap";
import { SPARK } from "@/lib/logo";

/** A star that trails the pointer, spins with speed, opens into a label, and throws sparks on click. The system cursor stays. */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // Sparks answer every press, touch included.
    whenMotion(() => {
      const burst = (e: PointerEvent) => {
        const sparks = gsap.utils.toArray<HTMLElement>("[data-spark]", root.current);
        gsap.killTweensOf(sparks);
        sparks.forEach((s, i) => {
          const a = (i / sparks.length) * Math.PI * 2 + Math.random() * 0.5, d = 46 + Math.random() * 70;
          gsap.fromTo(s, { x: e.clientX, y: e.clientY, scale: 0.4 + Math.random() * 0.9, rotate: 0, autoAlpha: 1 },
            { x: e.clientX + Math.cos(a) * d, y: e.clientY + Math.sin(a) * d, scale: 0, rotate: 240, duration: 0.7 + Math.random() * 0.35, ease: "power3.out" });
        });
      };
      window.addEventListener("pointerdown", burst, { passive: true });
      return () => window.removeEventListener("pointerdown", burst);
    });

    whenMotion(() => {
      const q = gsap.utils.selector(root);
      const [el] = q("[data-follow]"), [disc] = q("[data-disc]"), [label] = q("[data-label]"), [star] = q("[data-star]");
      const pos = { x: 0, y: 0 }, to = { x: 0, y: 0 };
      let current: string | null = null, shown = false, spin = 0;
      const move = (e: PointerEvent) => {
        to.x = e.clientX; to.y = e.clientY;
        if (!shown) { shown = true; Object.assign(pos, to); gsap.to(el, { autoAlpha: 1, duration: 0.3 }); }
        const next = (e.target as Element | null)?.closest?.<HTMLElement>("[data-cursor],[data-solid],input,textarea")?.dataset.cursor ?? null;
        if (next === current) return;
        current = next;
        if (next) label.textContent = next;
        gsap.to(disc, { scale: next ? 1 : 0, duration: 0.55, ease: next ? "back.out(1.8)" : "expo.out", overwrite: "auto" });
        gsap.to(star, { scale: next ? 0 : 1, duration: 0.35, ease: "expo.out", overwrite: "auto" });
      };
      const tick = () => {
        const dx = to.x - pos.x, dy = to.y - pos.y, speed = Math.min(1, Math.hypot(dx, dy) / 180);
        pos.x += dx * 0.18; pos.y += dy * 0.18; spin += 0.6 + speed * 22;
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        el.style.transform = `translate3d(${pos.x}px,${pos.y}px,0)`;
        disc.parentElement!.style.transform = `rotate(${angle}deg) scale(${1 + speed * 0.35},${1 - speed * 0.25})`;
        label.style.transform = `rotate(${-angle}deg)`;
        star.parentElement!.style.transform = `rotate(${spin}deg)`;
      };
      const leave = () => { shown = false; gsap.to(el, { autoAlpha: 0, duration: 0.2 }); };
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      gsap.ticker.add(tick);
      return () => { gsap.ticker.remove(tick); window.removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", leave); };
    }, FINE_POINTER);
  }, { scope: root });

  return (
    <div ref={root} aria-hidden className="pointer-events-none fixed top-0 left-0 z-80">
      <div data-follow className="invisible absolute">
        <div className="absolute"><div data-disc className="on-cream absolute grid size-26 -translate-x-1/2 -translate-y-1/2 scale-0 place-items-center rounded-full border border-navy/40"><span data-label className="font-bold" /></div></div>
        <div className="absolute top-5 left-5"><svg data-star viewBox="-10 -10 20 20" className="absolute -top-2.5 -left-2.5 size-5 overflow-visible"><path d={SPARK} className="fill-navy stroke-light" strokeWidth="1.6" paintOrder="stroke" /></svg></div>
      </div>
      {Array.from({ length: 10 }, (_, i) => (
        <svg key={i} data-spark viewBox="-10 -10 20 20" className="invisible absolute -top-2 -left-2 size-4 overflow-visible"><path d={SPARK} className="fill-navy stroke-light" strokeWidth="1.6" paintOrder="stroke" /></svg>
      ))}
    </div>
  );
}
