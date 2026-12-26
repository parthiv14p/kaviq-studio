"use client";

import { useRef, useState } from "react";
import { TransitionLink } from "@/components/motion/transition";
import { Label, Stop } from "@/components/world/stop";
import { useBrand } from "@/lib/brand";
import { pluck } from "@/lib/sound";
import { build, look, looks } from "@/lib/build";
import { ScrollTrigger, useGSAP, whenMotion } from "@/lib/gsap";

const steps = [["Sketch", "The idea, on paper."], ["Wireframe", "Everything finds its place."], ["Design", "Colour, type and pictures."], ["Live", "Working on every screen."]];

/** Scrolling through this stop builds a website on the screen in the studio, from pencil lines to a live page. */
export function SiteBuilder({ title, short, href, side }: { title: string; short: string; href: string; side: "l" | "r" }) {
  const root = useRef<HTMLDivElement>(null), bar = useRef<HTMLSpanElement>(null);
  const name = useBrand(), picked = look.use();
  const [step, setStep] = useState(3);
  useGSAP(() => {
    whenMotion(() => {
      const show = (p: number) => { const k = Math.min(1, p * 1.12); build.set(k); setStep(Math.min(3, Math.floor(k * 4))); if (bar.current) bar.current.style.transform = `scaleY(${k})`; };
      const st = ScrollTrigger.create({ trigger: root.current, start: "top 35%", end: "bottom bottom", onUpdate: (s) => show(s.progress), onRefresh: (s) => show(s.progress) });
      return () => { st.kill(); build.set(1); };
    });
  }, { scope: root });
  return (
    <div ref={root}>
      <Stop id="make-digital-experiences" side={side} data-lift="0.42" as="div" className="live:min-h-[340svh]">
        <div className="flex min-h-svh flex-col live:sticky live:top-0">
          <Label side={side}>
            <h3 className="text-title">{title}</h3>
            <p className="mt-4 live:max-lg:hidden">{short}</p>
            <div className="relative mt-4 pl-6 lg:mt-6">
              <span aria-hidden className="absolute inset-y-1 left-0 w-1 bg-navy/20"><span ref={bar} className="block size-full origin-top bg-navy" /></span>
              <ol className="grid gap-2 max-lg:grid-cols-2">
                {steps.map(([t, d], i) => <li key={t} aria-current={i === step ? "step" : undefined} className={`transition-opacity duration-300 ${i <= step ? "" : "opacity-55"}`}><span className="font-display text-xl">{t}</span><span className="block text-sm live:max-lg:sr-only">{i === 3 && name ? `${name}, working on every screen.` : d}</span></li>)}
              </ol>
            </div>
            <fieldset className="mt-5 still:hidden">
              <legend className="font-semibold">Now change its look</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {looks.map((l, i) => <button key={l} type="button" aria-pressed={i === picked} disabled={step < 2} onClick={() => { if (i === picked) return; look.set(i); [i * 3, i * 3 + 2, i * 3 + 4].forEach((n, j) => setTimeout(() => pluck(n, 0.6), j * 90)); }} className={`min-h-11 border-2 border-navy px-4 text-sm font-semibold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45 ${i === picked ? "bg-navy text-cream" : "enabled:hover:bg-mist"}`}>{l}</button>)}
              </div>
            </fieldset>
            <p className="mt-6"><TransitionLink href={href} className="link font-semibold">About {title.toLowerCase()}</TransitionLink></p>
          </Label>
        </div>
      </Stop>
    </div>
  );
}
