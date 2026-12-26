"use client";

import { gsap, motionOn } from "@/lib/gsap";
import { BrandSymbol } from "@/components/ui/symbol";
import { SPARK } from "@/lib/logo";

/** The envelope a finished letter goes into. It waits, unseen, over the letter. */
export function Envelope() {
  return (
    <div data-envelope aria-hidden className="pointer-events-none invisible absolute top-1/2 left-1/2 z-10 aspect-[1.55] w-[min(30rem,88%)] text-navy">
      <svg viewBox="0 0 310 200" className="absolute inset-0 size-full overflow-visible"><path d="M0 0H310V200H0Z" fill="#e3dcc6" /><path d="M0 200L130 92Q155 74 180 92L310 200Z" fill="#f0ebd9" stroke="#172137" strokeOpacity=".22" /><path data-flap d="M0 0L134 112Q155 128 176 112L310 0Z" fill="#f6f3e9" stroke="#172137" strokeOpacity=".28" /></svg>
      <svg data-seal viewBox="-22 -22 44 44" className="absolute top-[56%] left-1/2 -mt-[11%] -ml-[11%] w-[22%]"><circle r="19" fill="#172137" /><path d={SPARK} transform="scale(1.25)" fill="#f0ebd9" /></svg>
    </div>
  );
}

/** Folds the letter, seals it with the star and sends it to the moon. Resolves when it is on its way. */
export function send(letter: HTMLElement) {
  if (!motionOn()) return Promise.resolve();
  const form = letter.querySelector("form")!, env = letter.querySelector("[data-envelope]")!, seal = env.querySelector("[data-seal]")!, flap = env.querySelector("[data-flap]")!;
  const box = letter.getBoundingClientRect(), wide = innerWidth > 1023;
  // Seen from where the visitor is, however long the letter: the envelope forms in the middle of what is on screen.
  const middle = Math.max(140, Math.min(box.height - 140, innerHeight / 2 - box.top));
  return new Promise<void>((done) => {
    gsap.set(env, { xPercent: -50, yPercent: -50, top: middle }); gsap.set(letter, { transformPerspective: 1400 });
    gsap.timeline({ onComplete: done })
      .to(form, { autoAlpha: 0, duration: 0.35 }, 0)
      .to(letter, { "--fold-t": `${middle - 100}px`, "--fold-b": `${box.height - middle - 100}px`, duration: 0.75, ease: "power3.inOut" }, 0.1)
      .fromTo(env, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.35 }, 0.62)
      .set(letter, { "--paper": 0 }, 0.98)
      .fromTo(flap, { scaleY: -0.7, transformOrigin: "50% 0%" }, { scaleY: 1, duration: 0.55, ease: "power3.inOut" }, 0.75)
      .fromTo(seal, { scale: 2.6, autoAlpha: 0, rotate: -120 }, { scale: 1, autoAlpha: 1, rotate: 0, duration: 0.5, ease: "back.out(1.8)" }, 1.25)
      .to(env, { y: 26, rotate: -5, duration: 0.4, ease: "power2.out" }, 1.95)
      .to(env, { x: wide ? innerWidth * 0.44 : innerWidth * 0.12, duration: 1.25, ease: "power1.in" }, 2.3)
      .to(env, { y: -(wide ? innerHeight * 0.3 : innerHeight * 0.55), rotate: 16, scale: 0.04, duration: 1.25, ease: "power2.in" }, 2.3);
  });
}

/** Stamp in the corner of the letter. */
export function Stamp() {
  return (
    <div aria-hidden className="relative grid h-24 w-20 shrink-0 rotate-3 place-items-center bg-navy text-cream outline-4 outline-offset-[-1px] outline-dotted outline-light lg:h-30 lg:w-25">
      <BrandSymbol className="w-12 lg:w-15" />
      <svg viewBox="0 0 120 60" className="absolute -bottom-3 -left-14 w-28 rotate-[-14deg] fill-none stroke-navy/45" strokeWidth="2"><circle cx="30" cy="30" r="24" /><circle cx="30" cy="30" r="17" />{[14, 25, 36, 47].map((y) => <path key={y} d={`M54 ${y}q8 -6 16 0t16 0t16 0t16 0`} />)}</svg>
    </div>
  );
}
