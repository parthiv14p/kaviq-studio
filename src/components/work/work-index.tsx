"use client";

import { useRef, useState } from "react";
import { categories, projects, type Category } from "@/content/projects";
import { Flip, ScrollTrigger, gsap, motionOn, useGSAP, whenMotion } from "@/lib/gsap";
import { ProjectTile } from "./project-tile";

type Filter = "All" | Category;
const rows = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"];

export function WorkIndex() {
  const [filter, setFilter] = useState<Filter>("All");
  const grid = useRef<HTMLDivElement>(null);
  const flip = useRef<Flip.FlipState | null>(null);
  const shown = projects.filter((p) => filter === "All" || p.category === filter);

  const choose = (f: Filter) => {
    if (f === filter) return;
    if (motionOn()) flip.current = Flip.getState(grid.current!.children);
    setFilter(f);
  };

  useGSAP(() => {
    if (flip.current) {
      Flip.from(flip.current, {
        targets: grid.current!.children, duration: 0.8, ease: "expo.inOut", absolute: false,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.7, delay: 0.25, ease: "power3.out" }),
      });
      flip.current = null;
    }
    ScrollTrigger.refresh();
  }, { dependencies: [filter] });

  // The grid leans with scroll speed and settles when you stop.
  useGSAP(() => {
    whenMotion(() => {
      const lean = gsap.quickTo(grid.current, "skewY", { duration: 0.6, ease: "power3.out" });
      const st = ScrollTrigger.create({ trigger: grid.current, start: "top bottom", end: "bottom top", onUpdate: (self) => lean(gsap.utils.clamp(-3, 3, self.getVelocity() / -700)) });
      const rest = () => lean(0);
      ScrollTrigger.addEventListener("scrollEnd", rest);
      return () => { ScrollTrigger.removeEventListener("scrollEnd", rest); st.kill(); };
    });
  }, { scope: grid });

  return (
    <section data-solid className="on-cream relative px-gutter pt-16 pb-section lg:pt-24" aria-label="Projects">
      <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-x-7 gap-y-1 border-t-2 border-navy pt-4 pb-10 lg:pb-14">
        {(["All", ...categories] as Filter[]).map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => choose(f)} className="relative py-2.5 text-lg font-bold opacity-70 transition-opacity duration-300 after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-500 after:ease-ribbon hover:opacity-100 aria-pressed:opacity-100 aria-pressed:after:scale-x-100">
            {f}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">{shown.length} {shown.length === 1 ? "project" : "projects"} shown</p>
      <div ref={grid} className="grid-12 gap-y-14 max-lg:grid-cols-1 lg:gap-y-24">
        {shown.map((p, i) => (
          <div key={p.slug} data-flip-id={p.slug} className={shown.length % 2 && i === shown.length - 1 ? "lg:col-span-12" : rows[i % 4]}>
            <ProjectTile project={p} eager={i < 2} headingLevel="h2" frame="h-[clamp(19rem,46vw,44rem)]" sizes={shown.length === 1 ? "100vw" : "(min-width: 64rem) 58vw, 100vw"} />
          </div>
        ))}
      </div>
    </section>
  );
}
