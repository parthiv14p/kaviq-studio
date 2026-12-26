"use client";

import { useRef, type ReactNode } from "react";
import { FINE_POINTER, gsap, useGSAP, whenMotion } from "@/lib/gsap";

/** Leans its child towards the pointer. Desktop pointers only. */
export function Magnetic({ children, strength = 0.28 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    whenMotion(() => {
      const el = ref.current!;
      const x = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3.out" });
      const y = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3.out" });
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * strength);
        y((e.clientY - r.top - r.height / 2) * strength);
      };
      const leave = () => { x(0); y(0); };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
    }, FINE_POINTER);
  }, { scope: ref });
  return <span ref={ref} className="inline-block max-w-full">{children}</span>;
}
