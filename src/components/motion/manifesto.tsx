"use client";

import { useRef } from "react";
import { SplitText, gsap, useGSAP, whenMotion } from "@/lib/gsap";

const lines = [
  "We don't design to follow trends.", "We create to establish identities.", "Every detail has a purpose.", "Every idea deserves a voice.", "Every visual should leave an impression.",
];

/** Words light up at reading pace as the page scrolls. */
export function Manifesto() {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    whenMotion(() => {
      const split = SplitText.create("p", { type: "words", aria: "none" });
      gsap.fromTo(split.words, { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top 75%", end: "bottom 60%", scrub: 0.5 } });
      return () => split.revert();
    });
  }, { scope: ref });
  return (
    <div ref={ref} className="font-display text-display">
      {lines.map((l) => <p key={l} className="mb-[0.35em] last:mb-0">{l}</p>)}
    </div>
  );
}
