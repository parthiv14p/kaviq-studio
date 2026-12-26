"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { Dawn } from "@/components/entrance/dawn";
import { BrandSymbol, Wordmark } from "@/components/ui/symbol";
import { headlineActive, isAway, setOpening } from "@/lib/entrance";
import { gsap, motionOn } from "@/lib/gsap";
import { filmShows, holdPage, loaded, openPage, waitFor } from "@/lib/ready";
import { nightAt, sky, startSky } from "@/lib/sky";
import { pluck } from "@/lib/sound";
import { lite, onStage } from "@/lib/stage";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const NOT_HERE = "a,button,input,textarea,select,label,dialog,header,footer,[data-solid]";

/** Work that stands along the way. */
const WORKS = ["pahar", "kora", "nocturne"].map((n) => `/_next/image?url=${encodeURIComponent(`/media/${n}/cover.webp`)}&w=1080&q=75`);
/** What the journey says, and when. */
const LINES: [number, number, string][] = [[0.07, 0.27, "Every brand begins as a small light."], [0.31, 0.53, "We carry it all the way."], [0.81, 0.93, "Until everyone can see it."]];

/**
 * The loading screen and the opening of the home page are one film (src/lib/story). While the site loads, a traveller walks over still water
 * and the visitor helps them catch lights. Then the horizon opens, and scrolling walks them to the KAVIQ mark, whose sun is the way into the studio.
 * Other pages open as soon as they have loaded.
 */
export function Entrance() {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), cover = useRef<HTMLDivElement>(null), lead = useRef<HTMLParagraphElement>(null), tally = useRef<HTMLSpanElement>(null);
  useLayoutEffect(holdPage, []);

  useEffect(() => {
    const el = root.current!, c = canvas.current!, html = document.documentElement; let dead = false, over: (() => void) | null = null;
    waitFor(document.fonts.ready); waitFor(new Promise<void>((r) => { if (document.readyState === "complete") r(); else window.addEventListener("load", () => r(), { once: true }); }));

    /** Without motion or WebGL there is only a cover that clears. */
    const plain = () => {
      if (dead) return; filmShows(); const start = performance.now(); setOpening(1, false); el.style.animation = "none";
      const look = () => { if (dead) return; const t = performance.now() - start; if (t < 600 || (loaded() < 1 && t < 5000)) { requestAnimationFrame(look); return; } openPage(); el.style.transition = "opacity .35s"; el.style.opacity = "0"; setTimeout(() => { el.style.display = "none"; }, 400); };
      look();
    };
    if (!motionOn()) { plain(); return () => { dead = true; }; }

    startSky(); const again = html.classList.contains("seen"), phone = lite();
    const block = (e: Event) => { e.preventDefault(); e.stopPropagation(); }; el.addEventListener("wheel", block, { passive: false }); el.addEventListener("touchmove", block, { passive: false });
    // The count runs to 20 by itself (globals.css) and goes on from wherever it is when the film begins.
    let p = 0; const count = (aim: number, k: number) => { p += (aim - p) * k; el.style.setProperty("--p", String(p)); el.style.setProperty("--n", String(Math.round(p * 100))); };
    void import("@/lib/story/scene").then(async ({ createStory }) => {
      if (dead) return; const film = createStory(c, nightAt(sky.get()), WORKS, (n) => { tally.current!.textContent = n === 1 ? "1 light caught" : `${n} lights caught`; pluck(n * 2, 0.8); }); if (!film) { plain(); return; }
      film.resize(c.clientWidth, c.clientHeight, 1); await film.prepare(); if (dead) { film.dispose(); return; }
      // Whoever already waited for a slow download does not wait for the show as well.
      p = parseFloat(getComputedStyle(el).getPropertyValue("--p")) || 0; const shortest = again ? 1100 : performance.now() > 4500 ? 1900 : 2900;
      let clock = 0, veil = 0, entered = false, dpr = Math.min(devicePixelRatio, 1.5, Math.sqrt((film.modest ? 1.15e6 : 4e6) / (innerWidth * innerHeight))), slow = 0, drops = 0, shown = true, first = true, line = -1;
      const size = () => film.resize(c.clientWidth, c.clientHeight, dpr); size();

      /** How far the journey should be, by scrolling. Null where there is no journey: on every other page, and while flying there. */
      const want = () => { const s = document.querySelector<HTMLElement>("[data-entrance]"); if (!s || isAway()) return null; const r = s.getBoundingClientRect(); return clamp((-r.top / Math.max(1, r.height - innerHeight) - 0.01) / 0.86); };
      const enter = (at: number | null) => { entered = true; el.dataset.stage = "leave"; el.removeEventListener("wheel", block); el.removeEventListener("touchmove", block); if (at) film.skip(at); if (at !== null) setTimeout(openPage, at ? 0 : 1100); };
      let story = 0;

      const tick = (_: number, delta: number) => {
        const step = Math.min(50, delta), dt = step / 1000, goal = want(); clock += step;
        // A busy moment slows the count instead of making it jump.
        // The opening does not need the studio, so there it only waits a while for it; a link into the studio waits longer. The count never stands still.
        if (p < 1) { const longest = goal === 0 ? 4600 : 9000, aim = Math.min(1, 0.2 + (clock / shortest) * 0.8, 0.2 + Math.max(loaded(), clock / longest) * 0.8); count(aim, 0.12); if (aim === 1 && p > 0.994) count(1, 1); }
        if (p === 1 && !entered) enter(goal);
        const out = /* Past the end, the page never waits for the film to catch up. */ goal === null || goal >= 1 ? 1 : clamp((story - 0.92) / 0.075); if (entered) veil += Math.max(-dt * 2.4, Math.min(dt * 2.4, out - veil));
        setOpening(veil, veil < 1); if (entered && (goal === null ? veil > 0.4 : false)) openPage();
        if (entered && el.dataset.stage !== "hero" && (goal === null ? veil > 0.8 : film.ready() || goal > 0)) { el.dataset.stage = "hero"; openPage(); }
        if (veil >= 1) { if (shown) { shown = false; el.style.visibility = "hidden"; } if (goal !== null) { film.skip(goal); story = goal; } return; }
        if (!shown) { shown = true; el.style.visibility = ""; }
        const a = film.render({ dt, enter: entered && goal !== null, story: goal ?? story, night: nightAt(sky.get()) }); story = a.story; el.style.opacity = String(1 - veil);
        if (first) { first = false; el.dataset.film = ""; filmShows(); cover.current!.style.opacity = "0"; el.style.animation = "none"; }
        const ink = a.night > 0.5 && a.sun < 0.2 ? "var(--color-cream)" : "var(--color-navy)"; el.style.color = ink; el.style.setProperty("--head", ink);
        const n = entered && goal !== null ? LINES.findIndex(([x, y]) => story > x && story < y) : -1; if (n !== line) { line = n; const l = lead.current!; l.style.opacity = n < 0 ? "0" : "1"; if (n >= 0) { l.textContent = LINES[n][2]; /* The last one is read against the sun. */ l.style.color = n === 2 ? "var(--color-navy)" : ""; } }
        // Slower machines get fewer pixels rather than fewer frames.
        if (entered && delta < 200) { slow = slow * 0.96 + (delta > 20 ? 1 : 0) * 0.04; if (slow > 0.35 && dpr > 0.7 && (!phone || drops++ < 2)) { dpr = Math.max(0.7, dpr * 0.8); slow = 0; size(); } }
      };

      const here = (e: Event) => (!entered || (headlineActive() && veil < 0.05)) && !(e.target as Element | null)?.closest?.(NOT_HERE);
      const jump = (x: number, y: number) => { if (film.tap(x, y)) pluck(x / 90, 0.5); };
      const move = (e: PointerEvent) => film.move(e.clientX, e.clientY), down = (e: PointerEvent) => { if (!e.button && here(e)) jump(e.clientX, e.clientY); }, key = (e: KeyboardEvent) => { if (!entered && (e.key === " " || e.key === "ArrowUp")) { e.preventDefault(); film.jump(); } };
      const lost = () => { html.dataset.world = "off"; el.style.display = "none"; setOpening(1, false); openPage(); };
      c.addEventListener("webglcontextlost", lost); const offStage = onStage(c, size); window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("pointerdown", down); window.addEventListener("keydown", key); gsap.ticker.add(tick);
      over = () => { gsap.ticker.remove(tick); c.removeEventListener("webglcontextlost", lost); offStage(); window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", down); window.removeEventListener("keydown", key); film.dispose(); };
    }).catch(plain);
    return () => { dead = true; over?.(); el.removeEventListener("wheel", block); el.removeEventListener("touchmove", block); };
  }, []);

  return (
    <div ref={root} className="entrance" data-stage="load" aria-hidden>
      <canvas ref={canvas} className="absolute inset-x-0 top-0 h-full w-full pointer-coarse:h-lvh" />
      <div ref={cover} className="entry absolute inset-0 grid place-items-center bg-(--ground) transition-opacity duration-700">
        <Dawn /><BrandSymbol className="w-[min(18rem,50vw)] live:hidden" />
      </div>
      <div className="absolute inset-x-0 top-0 flex h-18 items-center px-gutter text-[1.6rem] leading-none in-data-[stage=hero]:hidden lg:h-20"><Wordmark /></div>
      <div className="absolute inset-x-0 bottom-[max(2rem,6svh)] flex flex-col gap-4 px-gutter transition-opacity duration-500 in-data-[stage=hero]:hidden in-data-[stage=leave]:opacity-0 still:hidden">
        <div className="flex items-end justify-between gap-6">
          <p className="text-lead font-medium opacity-0 transition-opacity duration-500 in-data-film:opacity-100"><span className="block pointer-coarse:hidden">Click to jump. Catch the light.</span><span className="hidden pointer-coarse:block">Tap to jump. Catch the light.</span><span ref={tally} className="block min-h-[1.42em] text-base" /></p>
          <p className="font-display text-[clamp(3rem,6vw,5.5rem)] leading-none font-normal tabular-nums"><span className="count" /></p>
        </div>
        <span className="relative block h-px bg-current/25"><span className="absolute inset-x-0 -top-px h-[3px] origin-left scale-x-(--p) bg-current" /></span>
      </div>
      <p ref={lead} className="absolute inset-x-0 top-[17svh] wide:top-[9svh] px-gutter text-center font-display text-[clamp(1.5rem,3.1vw,3.2rem)] leading-tight font-medium text-balance opacity-0 transition-opacity duration-500" />
    </div>
  );
}
