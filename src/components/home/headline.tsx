"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { headlineActive } from "@/lib/entrance";
import { gsap, motionOn } from "@/lib/gsap";
import { SPARK } from "@/lib/logo";

/** What the studio turns ideas into, in turn. */
const MADE = ["identities", "websites", "software", "brands"];
const LEAD = ["We", "turn", "ideas", "into"];
const PLAIN = /^[\p{Script=Latin}\p{N}\p{P}\p{Zs}]+$/u;

const ROOM = "(min-width: 64rem) and (min-aspect-ratio: 17/20) and (min-height: 501px) and (hover: hover) and (pointer: fine)";
/** Computers with motion on get the written headline. Phones and the still version keep the plain one. */
export const canWrite = () => motionOn() && matchMedia(ROOM).matches;
const watch = (f: () => void) => { const m = matchMedia(ROOM); m.addEventListener("change", f); return () => m.removeEventListener("change", f); };

/** Letters that join or stack, as in Gujarati or Arabic, stay together. */
const Word = ({ text }: { text: string }) => <span className="inline-block whitespace-nowrap">{(PLAIN.test(text) ? [...text] : [text]).map((c, i) => <span key={i} data-letter="" className="inline-block will-change-transform">{c}</span>)}</span>;

type Spot = { x: number; y: number };

/**
 * The star of the KAVIQ mark writes the headline: each letter begins as light and cools into ink. The star then rests as the full stop.
 * Every few seconds the last word dissolves and the star writes what else the studio makes. Letters swell where the pointer passes.
 */
export function Headline({ name, typed, className }: { name: string; typed: boolean; className: string }) {
  const fx = useSyncExternalStore(watch, canWrite, () => false), [turn, setTurn] = useState(0), last = name || MADE[turn % MADE.length];
  const root = useRef<HTMLSpanElement>(null), star = useRef<SVGSVGElement>(null), from = useRef<Spot | null>(null), begun = useRef(false);

  useLayoutEffect(() => {
    if (!fx) return;
    const el = root.current!, gem = star.current!, end = el.querySelector("[data-last]")!, all = [...el.querySelectorAll<HTMLElement>("[data-letter]")], word = all.filter((l) => end.contains(l)), wasBegun = begun.current;
    if (typed) { gsap.set(all, { clearProps: "opacity,filter,color,textShadow,y" }); gsap.set(gem, { x: 0, y: 0, scale: 1, opacity: 1 }); begun.current = true; return; }
    const letters = wasBegun ? word : all, box = el.getBoundingClientRect(), rest = gem.getBoundingClientRect(), home = { x: rest.left + rest.width / 2 - box.left - Number(gsap.getProperty(gem, "x")), y: rest.top + rest.height / 2 - box.top - Number(gsap.getProperty(gem, "y")) };
    // The way of the star: along the letters, with a small swing, then home to the end of the line.
    const spots: Spot[] = letters.map((l) => ({ x: l.getBoundingClientRect().left - box.left + l.offsetWidth * 0.5, y: l.getBoundingClientRect().top - box.top + l.offsetHeight * 0.52 }));
    const path = [from.current ?? { x: spots[0].x - 140, y: spots[0].y - 90 }, ...spots, home], pace = wasBegun ? 0.062 : 0.05, run = { k: 0 }, tl = gsap.timeline({ delay: wasBegun ? 0 : 0.25 });
    const glow = "0 0 0.35em rgb(255 226 166 / 0.95)";
    gsap.set(letters, { opacity: 0 });
    tl.to(run, { k: path.length - 1, duration: pace * path.length + 0.5, ease: "sine.inOut", onUpdate() {
      const i = Math.min(path.length - 2, Math.floor(run.k)), f = run.k - i, a = path[i], b = path[i + 1], lift = Math.sin(run.k * 1.15) * 13 * Math.min(1, path.length - 1 - run.k);
      gsap.set(gem, { x: a.x + (b.x - a.x) * f - home.x, y: a.y + (b.y - a.y) * f - home.y + lift });
    } }, 0).fromTo(gem, { scale: 0.4, opacity: wasBegun ? 1 : 0 }, { scale: 1.5, opacity: 1, duration: 0.35 }, 0).to(gem, { rotation: "+=360", duration: pace * path.length + 0.5, ease: "sine.inOut" }, 0);
    // Each letter lights up as the star reaches it.
    const total = pace * path.length + 0.5; letters.forEach((l, i) => {
      const at = (Math.acos(1 - (2 * (i + 1)) / (path.length - 1)) / Math.PI) * total;
      tl.fromTo(l, { opacity: 0, y: "0.22em", filter: "blur(9px)", color: "#fff6e2", textShadow: glow }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.5, ease: "power3.out" }, at).to(l, { color: "var(--head)", textShadow: "0 0 0.35em rgb(255 226 166 / 0)", duration: 0.9, ease: "power1.in", clearProps: "color,textShadow,filter" }, at + 0.16);
    });
    tl.to(gem, { scale: 1, duration: 0.6, ease: "back.out(3)" }, total - 0.1).add(() => { begun.current = true; }, total);

    // Then the last word makes room for the next one.
    let wait: gsap.core.Tween | null = null, out: gsap.core.Timeline | null = null;
    const next = () => {
      if (document.hidden || scrollY > 60 || !headlineActive()) { wait = gsap.delayedCall(1, next); return; }
      const b = el.getBoundingClientRect(), g = gem.getBoundingClientRect(), dust = [...el.querySelectorAll<SVGElement>("[data-dust]")]; from.current = { x: g.left + g.width / 2 - b.left, y: g.top + g.height / 2 - b.top };
      dust.forEach((d, i) => { const l = word[Math.floor((i / dust.length) * word.length)].getBoundingClientRect(); gsap.fromTo(d, { x: l.left - b.left + l.width / 2, y: l.top - b.top + l.height * 0.55, scale: 0, opacity: 1 }, { x: `+=${gsap.utils.random(-30, 60)}`, y: `-=${gsap.utils.random(50, 150)}`, rotation: gsap.utils.random(-180, 180), scale: gsap.utils.random(0.5, 1.2), opacity: 0, duration: gsap.utils.random(1, 1.8), delay: i * 0.03, ease: "power2.out" }); });
      out = gsap.timeline({ onComplete: () => setTurn((n) => n + 1) }).to(word, { opacity: 0, y: "-0.3em", filter: "blur(10px)", textShadow: glow, duration: 0.5, ease: "power2.in", stagger: { each: 0.03, from: "random" } });
    };
    if (!name) tl.add(() => { wait = gsap.delayedCall(turn ? 2.8 : 3.6, next); }, total + 0.6);
    return () => { tl.kill(); wait?.kill(); out?.kill(); };
  }, [fx, last, name, typed, turn]);

  // The pointer is a small lamp: letters near it grow heavier and lift.
  useEffect(() => {
    if (!fx) return; const el = root.current!, live = new Map<HTMLElement, number>(); let mx = -999, my = -999;
    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; }, away = () => { mx = -999; };
    const tick = (_: number, delta: number) => {
      const b = el.getBoundingClientRect(), near = headlineActive() && mx > b.left - 160 && mx < b.right + 160 && my > b.top - 160 && my < b.bottom + 160; if (!near && !live.size) return;
      const e = 1 - Math.exp(-Math.min(50, delta) / 90), letters = [...el.querySelectorAll<HTMLElement>("[data-letter]")], rects = letters.map((l) => l.getBoundingClientRect());
      letters.forEach((l, i) => {
        const r = rects[i], d = near ? Math.hypot(mx - (r.left + r.right) / 2, my - (r.top + r.bottom) / 2) : 999, goal = d > 170 ? 0 : (1 - d / 170) ** 2 * (3 - 2 * (1 - d / 170)), was = live.get(l) ?? 0, k = was + (goal - was) * e;
        if (k < 0.004 && !goal) { if (was) { live.delete(l); l.style.fontWeight = ""; l.style.translate = ""; } return; }
        live.set(l, k); l.style.fontWeight = String(Math.round(600 + k * 300)); l.style.translate = `0 ${(-k * 0.09).toFixed(4)}em`;
      });
      for (const l of live.keys()) if (!l.isConnected) live.delete(l);
    };
    window.addEventListener("pointermove", move, { passive: true }); document.documentElement.addEventListener("pointerleave", away); gsap.ticker.add(tick);
    return () => { window.removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", away); gsap.ticker.remove(tick); };
  }, [fx]);

  if (!fx) return <h1 data-after className={className}>We turn ideas into <span className="break-words">{name || "identities"}.</span></h1>;
  return (
    <h1 data-solid className={className}>
      <span className="sr-only">We turn ideas into {name || "identities"}.</span>
      <span ref={root} aria-hidden className="relative block text-wrap">
        {LEAD.slice(0, 3).map((w) => <span key={w}><Word text={w} /> </span>)}<br />
        <Word text={LEAD[3]} />{" "}
        <span data-last="" key={last}>{last.split(" ").map((w, i, a) => <span key={i} className={i === a.length - 1 ? "whitespace-nowrap" : ""}><Word text={w} />{i < a.length - 1 && " "}</span>)}</span>
        <svg ref={star} viewBox="-10 -10 20 20" className="ml-[0.06em] inline-block size-[0.3em] overflow-visible align-baseline drop-shadow-[0_0_0.16em_rgb(255_226_166/0.95)] will-change-transform"><path d={SPARK} fill="currentColor" /></svg>
        {Array.from({ length: 12 }, (_, i) => <svg key={i} data-dust="" viewBox="-10 -10 20 20" className="pointer-events-none absolute top-0 left-0 size-[0.13em] opacity-0"><path d={SPARK} fill="currentColor" /></svg>)}
      </span>
    </h1>
  );
}
