"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useScroll } from "@/components/motion/smooth-scroll";
import { ButtonLink } from "@/components/ui/button";
import { site } from "@/content/site";
import { saveBrief } from "@/lib/brief";
import { gsap, motionOn } from "@/lib/gsap";
import { SPARK } from "@/lib/logo";
import { setHour, sky } from "@/lib/sky";
import { pluck } from "@/lib/sound";
import { found, hiding, latest, near, startStars } from "@/lib/stars";
import { party } from "@/lib/world/link";

const Star = ({ on, className = "size-5" }: { on: boolean; className?: string }) => <svg viewBox="-11 -11 22 22" aria-hidden className={className}><path d={SPARK} strokeWidth="1.4" className={`stroke-current ${on ? "fill-current" : "fill-none"}`} /></svg>;
const words = ["", "One star found. Four more are hidden.", "Two found. Three to go.", "Three found. Two to go.", "Four found. One left."];

/** Counts the hidden stars, gives hints, and hands over the reward when all five are found. */
export function StarHunt() {
  const have = found.use(), last = latest.use(), all = have.length === hiding.length, warm = near.use() !== null && !all;
  const dialog = useRef<HTMLDialogElement>(null), sparks = useRef<HTMLDivElement>(null), tally = useRef<HTMLButtonElement>(null), flyer = useRef<HTMLDivElement>(null);
  const scroll = useScroll();
  const [past, setPast] = useState(false), [read, setRead] = useState<typeof last>(null);
  const note = last && last !== read && last.count < hiding.length ? words[last.count] : "";
  const open = () => { if (!dialog.current?.open) { dialog.current?.showModal(); scroll.stop(); } };

  useEffect(() => {
    startStars(); latest.set(null);
    // On screen between the courtyard and the roof, where the stars are.
    const look = () => setPast(scrollY > innerHeight * 1.1 && (document.querySelector("#your-project")?.getBoundingClientRect().top ?? 0) > innerHeight * 0.7); look();
    window.addEventListener("scroll", look, { passive: true }); return () => window.removeEventListener("scroll", look);
  }, []);
  useEffect(() => {
    if (!last) return;
    [0, 2, 4, 7].forEach((n, i) => setTimeout(() => pluck(n + last.count, 0.7), i * 90));
    if (last.from && motionOn() && tally.current && flyer.current) {
      // The star itself crosses the screen and settles in the tally.
      const r = tally.current.getBoundingClientRect(), slot = tally.current.children[hiding.findIndex((s) => s.id === last.id)]?.getBoundingClientRect() ?? r;
      gsap.timeline().set(flyer.current, { x: last.from[0], y: last.from[1], scale: 1.6, rotate: 0, autoAlpha: 1 }).to(flyer.current, { scale: 3.6, rotate: 180, duration: 0.45, ease: "back.out(2)" })
        .to(flyer.current, { x: slot.left + slot.width / 2, duration: 0.8, ease: "power2.in" }).to(flyer.current, { y: slot.top + slot.height / 2, scale: 0.5, rotate: 720, duration: 0.8, ease: "power1.in" }, "<")
        .set(flyer.current, { autoAlpha: 0 }).fromTo(tally.current, { scale: 1.25 }, { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.4)" });
    }
    if (last.count < hiding.length) { const id = setTimeout(() => setRead(last), 4200); return () => clearTimeout(id); }
    // The last one: everything jumps, stars burst, and a whole day goes round in a few seconds.
    if (!motionOn()) { open(); return; }
    party(); const bits = [...sparks.current!.children];
    const from = sky.get() ?? 12, day = { h: from };
    const spin = gsap.to(day, { h: from + 24, duration: 3.4, ease: "power2.inOut", onUpdate: () => setHour(day.h % 24, false), onComplete: () => setHour(from, false) });
    const burst = gsap.fromTo(bits, { x: 0, y: 0, scale: 0, rotate: 0, autoAlpha: 1 }, { x: () => gsap.utils.random(-0.55, 0.55) * innerWidth, y: () => gsap.utils.random(-0.55, 0.55) * innerHeight, scale: () => gsap.utils.random(0.6, 2.4), rotate: () => gsap.utils.random(-400, 400), duration: 2.2, ease: "expo.out", stagger: 0.012 });
    const fade = gsap.to(bits, { autoAlpha: 0, duration: 0.6, delay: 1.7, stagger: 0.01 }), id = setTimeout(open, 2100);
    return () => { clearTimeout(id); spin.kill(); burst.kill(); fade.kill(); setHour(from, false); gsap.set(bits, { autoAlpha: 0 }); };
    // Runs once per star taken.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last]);

  const claim = () => { saveBrief({ service: "not-sure", message: `I found all five stars in your studio, and I’d like my ${site.starReward}.` }); dialog.current?.close(); };
  return (
    <>
      <div className={`fixed top-21 left-3 z-40 lg:top-auto lg:bottom-3 flex items-center gap-2 transition-[opacity,visibility] duration-500 ${past || note ? "" : "invisible opacity-0"}`}>
        <button ref={tally} type="button" onClick={open} className="flex h-11 items-center gap-1 border-2 border-navy bg-light px-2.5 text-navy transition-colors duration-300 hover:bg-navy hover:text-cream" aria-label={`Hidden stars: ${have.length} of ${hiding.length} found. Show hints`}>
          {hiding.map((s) => <Star key={s.id} on={have.includes(s.id)} className={`size-5 ${warm && !have.includes(s.id) ? "live:animate-[twinkle_1.1s_ease-in-out_infinite]" : ""}`} />)}
        </button>
        <p role="status" className={`bg-navy px-3 py-2.5 text-sm font-semibold text-cream transition-opacity duration-300 ${note ? "" : "opacity-0"}`}>{note || "\u00a0"}</p>
        {warm && !note && <p aria-hidden className="absolute left-full -ml-7 bg-navy px-3 py-2.5 text-sm font-semibold whitespace-nowrap text-cream still:hidden">One is close</p>}
      </div>
      <div ref={flyer} aria-hidden className="pointer-events-none invisible fixed top-0 left-0 z-70"><svg viewBox="-10 -10 20 20" className="absolute -top-5 -left-5 size-10 overflow-visible"><path d={SPARK} strokeWidth="1" className="fill-navy stroke-cream" /></svg></div>
      <div ref={sparks} aria-hidden className="pointer-events-none fixed top-1/2 left-1/2 z-70 still:hidden">
        {Array.from({ length: 36 }, (_, i) => <svg key={i} viewBox="-10 -10 20 20" className="invisible absolute -top-5 -left-5 size-10 overflow-visible"><path d={SPARK} strokeWidth="1" className={i % 3 ? "fill-cream stroke-navy" : "fill-navy stroke-cream"} /></svg>)}
      </div>
      <dialog ref={dialog} onClose={scroll.start} onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }} aria-labelledby="hunt" className="on-cream m-auto w-[min(36rem,calc(100vw-2rem))] border-2 border-navy opacity-0 transition-[opacity,translate,display,overlay] transition-discrete duration-500 ease-settle backdrop:bg-navy/60 open:opacity-100 starting:open:translate-y-10 starting:open:opacity-0">
        <div className="p-6 lg:p-9">
          <div className="flex items-start justify-between gap-6">
            <h2 id="hunt" className="text-title">{all ? "You found all five." : "Five stars are hidden here."}</h2>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center"><X strokeWidth={1.75} className="size-6" /></button>
          </div>
          {all ? (
            <>
              <p className="mt-4 text-lead">You notice details, so we would like to meet you. Your reward is a {site.starReward}: we look at your brand together and tell you what we would change first.</p>
              <div className="mt-7" onClickCapture={claim}><ButtonLink href="/contact">Claim your review</ButtonLink></div>
            </>
          ) : (
            <>
              <p className="mt-4">Find them all on the home page and get a {site.starReward}.</p>
              <ul className="mt-5">
                {hiding.map((s) => { const on = have.includes(s.id); return <li key={s.id} className="flex items-center gap-4 border-t border-navy/25 py-3 last:border-b"><Star on={on} className="size-7 shrink-0" /><p><span className="font-semibold">{s.room}</span><br />{on ? "Found" : s.hint}</p></li>; })}
              </ul>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
