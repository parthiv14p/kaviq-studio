"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { SplitText, gsap, useGSAP, whenMotion } from "@/lib/gsap";

/** Headings swing in word by word; running text rises line by line. */
export function RevealText({ as: Tag = "p", children, className, delay = 0, id }: { as?: ElementType; children: ReactNode; className?: string; delay?: number; id?: string }) {
  const ref = useRef<HTMLElement>(null);
  const heading = typeof Tag === "string" && /^h\d$/.test(Tag);
  useGSAP(() => {
    whenMotion(() => {
      const scrollTrigger = { trigger: ref.current, start: "top 88%", once: true };
      const split = SplitText.create(ref.current!, {
        type: heading ? "lines,words" : "lines", mask: "lines", autoSplit: true, aria: "none", linesClass: "pb-[0.14em] -mb-[0.14em]",
        onSplit: (s) => heading
          ? gsap.from(s.words, { yPercent: 130, rotate: 14, transformOrigin: "0% 100%", duration: 1.25, delay, ease: "expo.out", stagger: 0.085, scrollTrigger })
          : gsap.from(s.lines, { yPercent: 115, duration: 1.1, delay, ease: "expo.out", stagger: 0.09, scrollTrigger }),
      });
      return () => split.revert();
    });
  }, { scope: ref });
  return <Tag ref={ref} id={id} className={className}>{children}</Tag>;
}

/** Uncovers an image from its lower edge while it settles from a zoom, then drifts with the scroll. */
export function RevealImage({ children, className = "", drift = 6 }: { children: ReactNode; className?: string; drift?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    whenMotion(() => {
      const trigger = ref.current!.parentElement;
      const inner = ref.current!.firstElementChild!;
      gsap.fromTo(ref.current, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut", clearProps: "clipPath", scrollTrigger: { trigger, start: "top 85%", once: true } });
      gsap.from(inner.firstElementChild, { scale: 1.35, duration: 1.9, ease: "expo.out", delay: 0.2, clearProps: "transform", scrollTrigger: { trigger, start: "top 85%", once: true } });
      if (drift) gsap.fromTo(inner, { yPercent: -drift, scale: 1 + drift / 42 }, { yPercent: drift, scale: 1 + drift / 42, ease: "none", scrollTrigger: { trigger, scrub: true } });
    });
  }, { scope: ref });
  return <div className={`overflow-hidden ${className}`}><div ref={ref} className="h-full overflow-hidden"><div className="h-full">{children}</div></div></div>;
}
