"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { TransitionLink } from "@/components/motion/transition";
import { nav } from "@/content/site";
import { FINE_POINTER, gsap, useGSAP, whenMotion } from "@/lib/gsap";

/** Which room each window looks into, and which part of the picture shows. */
const VIEWS: Record<string, { room: string; at: string }> = {
  "/": { room: "court", at: "79%" }, "/work": { room: "work-pahar", at: "28%" }, "/services": { room: "make-web-apps", at: "30%" }, "/about": { room: "tower", at: "71%" }, "/contact": { room: "roof", at: "76%" },
};
const links = [...nav, { label: "Contact", href: "/contact" }];
/** How far the pointer reaches, and how much the nearest window grows. */
const REACH = 170, GROW = 0.95;

/** The main navigation: five windows at the foot of the screen, each looking into the room it leads to. */
export function WindowNav({ hidden }: { hidden: boolean }) {
  const pathname = usePathname(), root = useRef<HTMLElement>(null);
  const isHere = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  useGSAP(() => {
    whenMotion(() => { gsap.from("li", { y: 150, duration: 1.1, ease: "back.out(1.3)", stagger: 0.07, delay: 0.5, clearProps: "transform" }); });
    whenMotion(() => {
      const list = root.current!.querySelector("ul")!, all = [...list.querySelectorAll<HTMLElement>("li")].map((li) => ({ li, to: gsap.quickTo(li, "--k", { duration: 0.35, ease: "power3.out" }) }));
      const near = (e: PointerEvent) => all.forEach(({ li, to }) => { const r = li.getBoundingClientRect(); to(1 + GROW * Math.max(0, 1 - Math.abs(e.clientX - r.left - r.width / 2) / REACH) ** 1.4); });
      const rest = () => all.forEach(({ to }) => to(1));
      const focus = (e: FocusEvent) => { const el = e.target as HTMLElement; if (el.matches(":focus-visible")) all.forEach(({ li, to }) => to(li.contains(el) ? 1.6 : 1)); };
      list.addEventListener("pointermove", near); list.addEventListener("pointerleave", rest); list.addEventListener("focusin", focus); list.addEventListener("focusout", rest);
      return () => { list.removeEventListener("pointermove", near); list.removeEventListener("pointerleave", rest); list.removeEventListener("focusin", focus); list.removeEventListener("focusout", rest); };
    }, FINE_POINTER);
  }, { scope: root });

  return (
    <nav ref={root} aria-label="Main" className={`pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center pb-2.5 transition-[translate] duration-700 ease-settle focus-within:translate-y-0 lg:pb-5 ${hidden ? "translate-y-[135%]" : ""}`}>
      <ul className="pointer-events-auto flex items-end gap-1.5 max-[350px]:gap-1 sm:gap-2.5 lg:gap-3">
        {links.map((n) => {
          const here = isHere(n.href), v = VIEWS[n.href];
          return (
            <li key={n.href} style={{ "--k": 1 } as React.CSSProperties}>
              <TransitionLink href={n.href} aria-current={here ? "page" : undefined} className="group flex flex-col items-center gap-1 font-display text-[0.8125rem] max-[350px]:text-xs leading-none font-semibold lg:gap-2 lg:text-base">
                <span className="relative block h-[calc(3rem*var(--k)*var(--at,1))] w-[calc(3.35rem*var(--k)*var(--at,1))] overflow-hidden rounded-t-full bg-light p-[3px] shadow-[0_14px_30px_-10px_rgb(23_33_55/0.65)] transition-[--at] duration-500 group-aria-[current=page]:[--at:1.16] lg:h-[calc(4.6rem*var(--k)*var(--at,1))] lg:w-[calc(3.9rem*var(--k)*var(--at,1))]">
                  <span className="relative block size-full overflow-hidden rounded-t-full"><Image src={`/media/rooms/${v.room}.webp`} alt="" fill sizes="340px" loading="eager" className="object-cover transition-[scale] duration-700 ease-settle group-hover:scale-115" style={{ objectPosition: `${v.at} 50%` }} /></span>
                </span>
                <span className="bg-navy px-1.5 py-1 text-cream transition-colors duration-300 group-hover:bg-light group-hover:text-navy group-aria-[current=page]:bg-light group-aria-[current=page]:text-navy lg:px-2">{n.label}</span>
              </TransitionLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
