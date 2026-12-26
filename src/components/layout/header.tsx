"use client";

import { ArrowUpRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SkyDial } from "@/components/studio/sky-dial";
import { SoundSwitch } from "@/components/motion/sound-switch";
import { TransitionLink } from "@/components/motion/transition";
import { Roll } from "@/components/ui/roll";
import { BrandSymbol, Wordmark } from "@/components/ui/symbol";
import { WindowNav } from "./window-nav";

/** The logo and the studio controls at the top, the windows into every room at the bottom. Both step aside while you read on. */
export function Header() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false), [hidden, setHidden] = useState(false), [reach, setReach] = useState(false), [end, setEnd] = useState(false), [writing, setWriting] = useState(false);

  useEffect(() => {
    let last = scrollY;
    const onScroll = () => {
      const y = scrollY; setSolid(y > 60);
      // The footer has its own links, so the windows leave it clear.
      const foot = document.querySelector("footer")?.getBoundingClientRect().top ?? Infinity; setEnd(foot < innerHeight * 0.7);
      if (Math.abs(y - last) > 6) { setHidden(y > last && y > 120); last = y; }
    };
    // Reaching for the foot of the screen brings the windows back.
    const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") setReach((was) => e.clientY > innerHeight - (was ? 190 : 56)); };
    // While someone is writing, nothing may cover the line they are on.
    const onFocus = () => setWriting(!!document.activeElement?.closest("main form"));
    document.addEventListener("focusin", onFocus); document.addEventListener("focusout", onFocus);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("pointermove", onMove, { passive: true });
    return () => { document.removeEventListener("focusin", onFocus); document.removeEventListener("focusout", onFocus); window.removeEventListener("scroll", onScroll); window.removeEventListener("pointermove", onMove); };
  }, []);

  // Over a page the logo and controls stand on their own navy plates. At the top they stand straight on the sky.
  const dark = !/^\/($|work|services|about)/.test(pathname);
  const ground = solid ? "night bg-navy [--bar:var(--color-navy)]" : dark ? "night [--bar:var(--color-navy)]" : "sky-ink";
  const plate = `pointer-events-auto flex h-13 items-center transition-[background-color,color,padding] duration-500 ease-settle lg:h-14 ${solid ? "px-4 lg:px-5" : "px-0"} ${ground}`;
  return (
    <>
      <header className={`pointer-events-none fixed inset-x-0 top-0 z-50 flex items-start justify-between px-gutter pt-3 transition-[translate] duration-700 ease-settle focus-within:translate-y-0 lg:pt-5 ${hidden || writing ? "-translate-y-[130%]" : ""}`}>
        <TransitionLink href="/" aria-label="KAVIQ Studio, home" className={`${plate} group gap-3 text-[1.5rem] leading-none lg:text-[1.65rem]`}><BrandSymbol className="w-8 transition-[rotate] duration-700 ease-settle group-hover:-rotate-12 lg:w-9" /><Wordmark /></TransitionLink>
        <div className={`${plate} gap-4 lg:gap-7`}>
          <SkyDial />
          <SoundSwitch />
          <TransitionLink href="/contact" aria-current={pathname.startsWith("/contact") ? "page" : undefined} className="group hidden items-center gap-1.5 py-2 text-base font-semibold lg:flex">
            <Roll>Let’s Talk</Roll>
            <ArrowUpRight aria-hidden strokeWidth={1.75} className="size-5 transition-transform duration-500 ease-settle group-hover:translate-x-1 group-hover:-translate-y-1" />
          </TransitionLink>
        </div>
      </header>
      <WindowNav hidden={(hidden && !reach) || end || writing} />
    </>
  );
}
