"use client";

import { useEffect, useRef, useState } from "react";
import { RevealText } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { Stop } from "@/components/world/stop";
import type { ServiceId } from "@/content/services";
import { useBrand } from "@/lib/brand";
import { saveBrief } from "@/lib/brief";
import { gsap, useGSAP, whenMotion } from "@/lib/gsap";
import { choose } from "@/lib/world/link";

type Need = { label: string; says: string; service: ServiceId };
const needs: Need[] = [
  { label: "Brand identity", says: "a brand identity", service: "brand-identity" },
  { label: "Custom software", says: "custom software", service: "web-apps" },
  { label: "Website", says: "a website", service: "digital-experiences" },
  { label: "Social media", says: "social media design", service: "social-media" },
  { label: "Motion & reels", says: "motion and reels", service: "reels-video" },
  { label: "Posters & campaigns", says: "posters and campaigns", service: "graphic-design" },
];
const starts = [{ label: "Just an idea", says: "I have an idea" }, { label: "A running business", says: "I run a business" }, { label: "Ready for a redesign", says: "I have a brand that is ready for a redesign" }];
const whens = [{ label: "As soon as possible", says: "as soon as possible" }, { label: "In a few months", says: "in the next few months" }, { label: "No fixed date", says: "with no fixed date" }];

const list = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);

/** Visitors put their own project together. Each choice is built on the table in front of them, and the sentence below becomes their brief. */
export function ProjectBuilder() {
  const root = useRef<HTMLDivElement>(null);
  const name = useBrand();
  const [picked, setPicked] = useState<string[]>(["Website"]);
  const [start, setStart] = useState(0);
  const [when, setWhen] = useState(1);
  const [idea, setIdea] = useState("");

  useGSAP(() => {
    whenMotion(() => { gsap.from("[data-need]", { yPercent: 110, duration: 0.9, ease: "expo.out", stagger: 0.06, scrollTrigger: { trigger: "[data-needs]", start: "top 85%", once: true } }); });
  }, { scope: root });
  // Whatever is ticked here stands on the table on the roof.
  useEffect(() => { choose(needs.filter((n) => picked.includes(n.label)).map((n) => n.service)); }, [picked]);

  const chosen = needs.filter((n) => picked.includes(n.label));
  const told = chosen.length ? `${starts[start].says} and I need ${list(chosen.map((n) => n.says))}, ${whens[when].says}.` : `${starts[start].says} and I’m not sure what I need yet.`;
  const sentence = name ? `${told} It’s for ${name}.` : told;
  const toggle = (n: Need) => setPicked((p) => (p.includes(n.label) ? p.filter((x) => x !== n.label) : [...p, n.label]));
  const save = () => saveBrief({ service: chosen.length === 1 ? chosen[0].service : "not-sure", message: idea.trim() ? `${sentence}\n\n${idea.trim()}` : sentence });

  const choice = (name: string, legend: string, options: { label: string }[], value: number, set: (i: number) => void) => (
    <fieldset>
      <legend className="mb-3 text-lg font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o, i) => (
          <label key={o.label} className="cursor-pointer border-2 border-navy/35 px-4 py-2 font-medium transition-colors duration-300 hover:border-navy has-checked:border-navy has-checked:bg-navy has-checked:text-cream has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-navy">
            <input type="radio" name={name} checked={value === i} onChange={() => set(i)} className="sr-only" />{o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <div ref={root}><Stop id="table" side="r" htmlId="your-project" aria-labelledby="builder" className="justify-center py-28 max-lg:pt-[56svh]">
      <div data-solid className="label relative lg:w-[min(41rem,48vw)]">
        <RevealText as="h2" id="builder" className="relative max-w-[8em] text-title lg:text-[clamp(2.4rem,4.4vw,4.6rem)] uppercase">Now, your idea.</RevealText>
        <div className="mt-8" />
        <div role="group" aria-labelledby="needs-label">
          <p id="needs-label" className="mb-4 text-lg font-semibold">What should we make? Pick as many as you like.</p>
          <ul data-needs>
            {needs.map((n) => {
              const on = picked.includes(n.label);
              return (
                <li key={n.label} className="overflow-hidden border-t border-navy/25 last:border-b">
                  <button
                    data-need type="button" aria-pressed={on} onClick={() => toggle(n)}
                    className={`group/need flex w-full items-center justify-between gap-6 py-2.5 text-left font-display text-[clamp(1.2rem,1.9vw,1.8rem)] leading-tight transition-[padding,opacity] duration-500 ease-settle hover:pl-3 ${on ? "" : "opacity-65 hover:opacity-100"}`}
                  >
                    {n.label}
                    <span aria-hidden className={`grid size-7 shrink-0 place-items-center border-2 border-navy transition-colors duration-300 ${on ? "bg-navy" : ""}`}><svg viewBox="0 0 20 20" className={`size-4 fill-none stroke-cream transition-transform duration-500 ease-settle ${on ? "" : "scale-0"}`} strokeWidth="2.5"><path d="M3 10.5l4.5 4.5L17 5" /></svg></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="mt-8 space-y-6">
          {choice("start", "Where are you now?", starts, start, setStart)}
          {choice("when", "When do you need it?", whens, when, setWhen)}
          <div>
            <label htmlFor="idea" className="text-lg font-semibold">Your idea in one line <span className="ml-2 font-sans text-sm font-normal tracking-normal">Optional</span></label>
            <input id="idea" value={idea} maxLength={200} onChange={(e) => setIdea(e.target.value)} className="mt-1 block w-full rounded-none border-0 border-b-2 border-navy/50 bg-transparent py-2.5 text-lg transition-colors duration-300 placeholder:text-navy/65 hover:border-navy focus:border-navy" placeholder="Coffee, roasted before sunrise" />
          </div>
        </div>
      <div className="mt-8 border-t-2 border-navy pt-6">
        <p aria-live="polite" className="text-lead font-semibold">{sentence}</p>
        <div className="mt-6" onClickCapture={save}><ButtonLink href="/contact">Send this brief</ButtonLink></div>
      </div>
      </div>
    </Stop></div>
  );
}
