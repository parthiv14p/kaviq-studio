import { ArrowUp } from "lucide-react";
import { MotionSwitch } from "@/components/motion/motion-switch";
import { TransitionLink } from "@/components/motion/transition";
import { BackUp } from "@/components/layout/back-up";
import { InstagramLink } from "@/components/ui/instagram-link";
import { Roll } from "@/components/ui/roll";
import { services } from "@/content/services";
import { nav, site } from "@/content/site";
import { SPARK } from "@/lib/logo";
import { Shore } from "./shore";

/** A few fixed stars, bigger towards the edges, so the sky looks the same on every visit. */
const stars = [[4, 16, 9], [13, 62, 6], [31, 9, 7], [44, 44, 5], [57, 14, 10], [66, 58, 6], [78, 8, 6], [88, 40, 8], [96, 18, 6], [52, 76, 6], [22, 84, 7], [92, 74, 9]];

export function Footer() {
  return (
    <footer className="on-navy relative z-10 overflow-hidden px-gutter pt-20 lg:pt-28">
      <div aria-hidden className="absolute inset-x-0 top-0 h-3/5">{stars.map(([x, y, s], i) => <svg key={x} viewBox="-10 -10 20 20" className="absolute live:animate-[glint_5s_ease-in-out_infinite]" style={{ left: `${x}%`, top: `${y}%`, width: s * 1.5, animationDelay: `${-i * 0.9}s` }}><path d={SPARK} className="fill-cream/60" /></svg>)}</div>
      <div className="relative grid gap-14 lg:grid-cols-12 lg:gap-8">
        <p className="font-display text-[clamp(2rem,4.3vw,4.6rem)] leading-none lg:col-span-7">Ideas into Identity.<br />Creativity into Impact.</p>
        <div className="grid grid-cols-2 gap-8 lg:col-span-5">
          <nav aria-label="Footer">
            <ul className="space-y-1">
              {[...nav, { label: "Contact", href: "/contact" }].map((n) => <li key={n.href}><TransitionLink href={n.href} className="group inline-block py-1 font-display text-xl font-semibold"><Roll>{n.label}</Roll></TransitionLink></li>)}
            </ul>
          </nav>
          <nav aria-label="Services">
            <ul className="space-y-1">
              {services.map((s) => <li key={s.id}><TransitionLink href={`/services#${s.id}`} className="inline-block py-1 text-mist transition-colors duration-300 hover:text-cream focus-visible:text-cream">{s.title}</TransitionLink></li>)}
            </ul>
          </nav>
        </div>
      </div>
      <div className="relative mt-16 flex flex-wrap items-center gap-x-10 gap-y-4 border-t border-cream/25 pt-5 lg:mt-24">
        <InstagramLink className="link font-semibold" />
        <MotionSwitch />
        <BackUp className="group ml-auto inline-flex min-h-11 items-center gap-3 font-semibold">Back to the top <span className="grid h-11 w-9 place-items-center overflow-hidden rounded-t-full bg-cream text-navy"><ArrowUp aria-hidden strokeWidth={1.75} className="size-5 transition-[translate] duration-500 ease-settle group-hover:-translate-y-1" /></span></BackUp>
      </div>
      <Shore />
      <div className="relative -mx-gutter flex flex-wrap justify-between gap-x-8 gap-y-1 px-gutter pb-5 text-sm">
        <p>© 2026 {site.name}. All Rights Reserved.</p>
        <p>KAVIQ® Studio</p>
      </div>
    </footer>
  );
}
