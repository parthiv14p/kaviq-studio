import type { ReactNode } from "react";
import { RevealText } from "@/components/motion/reveal";
import { Stop } from "@/components/world/stop";

/** Page opening: you have just flown into this page's room. */
export function PageIntro({ title, stop, boxed, night, bare, after, children }: { title: string; stop: string; /** Keeps the title on its card where the view behind it is busy. */ boxed?: boolean; /** Light lettering, for rooms seen after dark. */ night?: boolean; /** Sets the text straight on the scene, without a card. */ bare?: boolean; /** Links under the text. */ after?: ReactNode; children?: ReactNode }) {
  if (boxed) return (
    <Stop id={stop} as="header" side="r" data-slide="0.46" className="justify-end pt-32 pb-28 lg:pb-36">
      <div data-solid className="label relative w-fit max-w-[44rem]">
        <RevealText as="h1" className="text-display uppercase">{title}</RevealText>
        {children && <RevealText delay={0.25} className="mt-5 max-w-[28em] text-lead">{children}</RevealText>}
      </div>
    </Stop>
  );
  return (
    <Stop id={stop} as="header" side="r" data-slide="0.46" className={`justify-end pt-32 pb-28 lg:pb-36 ${night ? "night" : ""}`}>
      <RevealText as="h1" className="relative max-w-[10em] text-display uppercase">{title}</RevealText>
      {children && <div data-solid className={`relative mt-6 ${bare ? "max-w-[24em]" : "label max-w-[31rem] lg:mt-8"}`}><RevealText delay={0.25} className="text-lead">{children}</RevealText></div>}
      {after && <div data-solid className="relative mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">{after}</div>}
    </Stop>
  );
}
