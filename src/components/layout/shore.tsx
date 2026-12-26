"use client";

import { useRef } from "react";
import { gsap, motionOn, useGSAP, whenMotion } from "@/lib/gsap";
import { createWalker, WALKER } from "./walker";

const NAME = [..."KAVIQ"];
const type = "flex font-display font-extrabold! text-[calc((100vw-2*var(--spacing-gutter))/3.12)] leading-[0.74] select-none -ml-[0.06em]";

/**
 * The end of the walk. The name stands in still water and the traveller walks along the top of it, towards the pointer.
 * Letters rise under their feet, and the water mirrors everything.
 */
export function Shore() {
  const root = useRef<HTMLDivElement>(null), man = useRef<SVGSVGElement>(null);
  useGSAP(() => {
    const el = root.current!, svg = man.current!, tall = [...el.querySelectorAll<HTMLElement>("[data-l]")], glass = [...el.querySelectorAll<HTMLElement>("[data-g]")];
    const scale = Math.max(0.72, Math.min(1.45, innerWidth / 1050)), walker = createWalker(svg, scale);
    // Where the flat tops of the letters are, measured from the font itself.
    const pen = document.createElement("canvas").getContext("2d")!; let cap = 0.7, base = 0.7;
    const measure = () => { const s = getComputedStyle(tall[0]); pen.font = `${s.fontWeight} 200px ${s.fontFamily}`; const m = pen.measureText("K"); cap = m.actualBoundingBoxAscent / 200; const a = m.fontBoundingBoxAscent / 200, d = m.fontBoundingBoxDescent / 200; base = (0.74 - a - d) / 2 + a; el.style.setProperty("--base", `${base}em`); };
    measure(); void document.fonts.ready.then(measure);
    const floor = (x: number) => {
      const box = el.getBoundingClientRect(); let best: number | null = null;
      for (const l of tall) { const r = l.getBoundingClientRect(), pad = r.width * 0.045; if (x + box.left > r.left + pad && x + box.left < r.right - pad) best = r.top - box.top + (r.height * (base - cap)) / 0.74; }
      return best;
    };
    const middle = (i: number) => { const r = tall[i].getBoundingClientRect(); return r.left + r.width / 2 - el.getBoundingClientRect().left; };
    // Without motion they simply stand on the V.
    if (!motionOn()) { const stand = () => { const x = middle(2); walker.step(0.001, 1, x, floor); for (let i = 0; i < 260; i++) walker.step(0.03, 1, x, () => floor(x)); }; void document.fonts.ready.then(() => requestAnimationFrame(stand)); window.addEventListener("resize", stand); return () => window.removeEventListener("resize", stand); }

    whenMotion(() => {
      gsap.from("[data-rise]", { yPercent: (i) => 55 + i * 22, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "clamp(bottom bottom)", scrub: 0.5 } });
      gsap.from("[data-sink]", { yPercent: (i) => -55 - i * 22, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "clamp(bottom bottom)", scrub: 0.5 } });
      const lift = tall.map(() => 1); let want = -60, calm = 0, seen = false, held = false;
      const tick = (time: number, delta: number) => {
        if (!seen) return; const dt = Math.min(0.04, delta / 1000);
        // Left alone, they stroll from letter to letter.
        if (!held && (calm -= dt) < 0) { want = middle(Math.floor(Math.random() * NAME.length)); calm = 3.4 + Math.random() * 3; }
        walker.step(dt, time, want, floor);
        const box = el.getBoundingClientRect();
        tall.forEach((l, i) => { const r = l.getBoundingClientRect(), k = Math.max(0, 1 - Math.abs(walker.x + box.left - r.left - r.width / 2) / (r.width * 1.15)); lift[i] += (1 + k * k * 0.16 - lift[i]) * Math.min(1, dt * 7); l.style.transform = `scaleY(${lift[i]})`; glass[i].style.transform = `scaleY(${lift[i]})`; });
      };
      const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; held = true; want = e.clientX - el.getBoundingClientRect().left; };
      const leave = () => { held = false; calm = 1.6; };
      const press = (e: PointerEvent) => { if ((e.target as Element).closest("a,button")) return; if (e.pointerType !== "mouse") { want = e.clientX - el.getBoundingClientRect().left; calm = 5; } walker.jump(); };
      const foot = el.closest("footer")!, watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { rootMargin: "80px" }); watch.observe(el);
      foot.addEventListener("pointermove", move); foot.addEventListener("pointerleave", leave); foot.addEventListener("pointerdown", press); gsap.ticker.add(tick);
      return () => { watch.disconnect(); foot.removeEventListener("pointermove", move); foot.removeEventListener("pointerleave", leave); foot.removeEventListener("pointerdown", press); gsap.ticker.remove(tick); };
    });
  }, { scope: root });
  return (
    <div ref={root} aria-hidden className="relative">
      <svg ref={man} viewBox="0 0 64 62" className="pointer-events-none absolute top-0 left-0 z-10 h-[62px] w-16 origin-bottom overflow-visible" style={{ transform: "translateX(-300px)" }} dangerouslySetInnerHTML={{ __html: WALKER }} />
      <div className="overflow-hidden pt-[clamp(6rem,12vw,13rem)]">
        <div className={`${type} -mb-[calc((0.74em-var(--base,0.7em)))]`}>{NAME.map((l) => <span key={l} data-rise className="block"><span data-l className="block" style={{ transformOrigin: "50% var(--base, 0.7em)" }}>{l}</span></span>)}</div>
      </div>
      <div className="relative -mx-gutter h-[clamp(5rem,13vw,13rem)] overflow-hidden border-t border-cream/40 bg-linear-to-b from-steel/45 to-navy px-gutter">
        <div className={`${type} origin-top opacity-45 mask-[repeating-linear-gradient(#000_0_9px,#0000_9px_12px)] live:animate-[water_3.4s_linear_infinite]`}>
          {NAME.map((l) => <span key={l} data-sink className="block"><span data-g className="block" style={{ transformOrigin: "50% 0" }}><span className="block" style={{ transform: "translateY(calc(var(--base, 0.7em) - 0.74em)) scaleY(-1)", transformOrigin: "50% 50%" }}>{l}</span></span></span>)}
        </div>
        <div className="absolute inset-0 bg-linear-to-b from-transparent to-navy" />
      </div>
    </div>
  );
}
