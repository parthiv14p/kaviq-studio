"use client";

import { useRef, useSyncExternalStore } from "react";
import { canWrite, Headline } from "@/components/home/headline";
import { NameLine } from "@/components/home/name-line";
import { ButtonLink } from "@/components/ui/button";
import { HiddenStar } from "@/components/studio/hidden-star";
import { Stop } from "@/components/world/stop";
import { useBrand } from "@/lib/brand";
import { typing } from "@/lib/entrance";
import { gsap, ScrollTrigger, SplitText, useGSAP, whenMotion } from "@/lib/gsap";

const snug = "whitespace-nowrap max-sm:gap-2! max-sm:pr-2.5! max-sm:pl-3! max-sm:text-[0.875rem]! max-[374px]:[&>span[aria-hidden]]:hidden max-[374px]:pr-3! [@media(max-height:500px)]:gap-2! [@media(max-height:500px)]:pr-3! [@media(max-height:500px)]:pl-3.5! [@media(max-height:500px)]:text-[0.875rem]!";

/**
 * The opening of the home page. Behind these words runs a short film (src/lib/story, src/components/entrance).
 * The section is tall: scrolling through it walks the traveller to the mark, and the visitor into the courtyard.
 */
export function Hero() {
  const root = useRef<HTMLDivElement>(null), brand = useBrand(), typed = useSyncExternalStore(typing.on, typing.get, () => ""), name = typed || brand;
  useGSAP(() => {
    whenMotion(() => {
      const written = canWrite(), late = written ? 0.9 : 0.15;
      // Under a written headline the sentence follows word by word.
      if (written) gsap.from(SplitText.create("[data-lede]", { type: "words" }).words, { opacity: 0, y: 12, filter: "blur(6px)", duration: 0.7, ease: "power2.out", stagger: 0.035, delay: 1 });
      gsap.from(written ? "[data-after]:not(h1,[data-lede])" : "[data-after]", { y: 34, autoAlpha: 0, duration: 1.1, ease: "expo.out", stagger: 0.1, delay: late });
      const words = gsap.fromTo("[data-words]", { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -40, ease: "none", paused: true });
      ScrollTrigger.create({ trigger: "[data-entrance]", start: "top top", end: () => `+=${innerHeight * 0.3}`, scrub: true, animation: words });
    });
  }, { scope: root });
  return (
    <div ref={root}>
      <Stop id="court" side="c" htmlId="top" data-entrance="" className="live:h-[440svh]">
        <HiddenStar id="court" />
        <div data-words className="entry sticky top-0 flex h-svh flex-col">
          <p data-after aria-hidden className="absolute right-gutter bottom-7 hidden items-center gap-3 text-sm font-semibold still:hidden wide:flex">Scroll to walk along <span className="relative block h-10 w-px overflow-hidden bg-current/25"><span className="absolute inset-x-0 top-0 h-4 animate-[lead_2.2s_var(--ease-settle)_infinite] bg-current" /></span></p>
          <div className="flex h-full flex-col justify-between pt-22 pb-26 wide:justify-center wide:gap-7 wide:[@media(max-height:500px)]:justify-start wide:[@media(max-height:500px)]:gap-3 wide:[@media(max-height:500px)]:pt-18 wide:pt-0 wide:pb-10 wide:max-w-[46vw]">
            <Headline name={name} typed={!!typed} className="font-display text-[clamp(2.3rem,11.4vw,4.6rem)] leading-[0.98] font-semibold tracking-[-0.02em] text-balance normal-case wide:text-[clamp(2rem,min(5.6vw,11svh),7rem)]" />
            <div className="flex flex-col gap-5 wide:gap-7 [@media(max-height:500px)]:gap-3!">
              <p data-after data-lede data-solid className="max-w-[31rem] text-base font-medium lg:text-lead [@media(max-height:500px)]:text-sm">An independent creative studio crafting distinctive identities, websites, and custom web apps for brands with ambition.</p>
              <div data-after data-solid className="flex flex-wrap items-center gap-2 sm:gap-3">
                <ButtonLink href="/work" tone="ink" arrow="in" className={snug}>Explore Our Work</ButtonLink>
                <ButtonLink href="/contact" tone="rim" className={snug}>Start a Project</ButtonLink>
              </div>
              <div data-after data-solid className="max-w-[24rem] [@media(max-height:700px)_and_(max-aspect-ratio:17/20)]:hidden [@media(max-height:500px)]:hidden"><NameLine /></div>
            </div>
          </div>
        </div>
      </Stop>
    </div>
  );
}
