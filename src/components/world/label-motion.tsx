"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, whenMotion } from "@/lib/gsap";

/** The label swings in from its side as you reach it, its lines follow, and it swings away again as you go back. */
export function LabelMotion({ side, className, children }: { side: "l" | "r"; className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    whenMotion(() => {
      const from = side === "l" ? 1 : -1;
      gsap.timeline({ scrollTrigger: { trigger: ref.current, start: "top 88%", toggleActions: "play none none reverse" } })
        .from(ref.current, { x: from * 90, rotateY: from * -38, transformPerspective: 1100, transformOrigin: side === "l" ? "100% 50%" : "0% 50%", opacity: 0, duration: 1, ease: "expo.out" })
        .from([...ref.current!.children], { y: 34, opacity: 0, duration: 0.8, ease: "expo.out", stagger: 0.07 }, 0.15);
    });
  }, { scope: ref });
  return <div ref={ref} data-solid className={className}>{children}</div>;
}
