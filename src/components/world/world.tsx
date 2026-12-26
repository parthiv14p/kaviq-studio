"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useNavigate } from "@/components/motion/transition";
import { brandName, onBrand } from "@/lib/brand";
import { setFold } from "@/lib/fold";
import { gsap, motionOn } from "@/lib/gsap";
import { openFor, showing, waitFor } from "@/lib/ready";
import { headlineActive, studioHidden } from "@/lib/entrance";
import { nudgeOrder } from "@/lib/orders";
import { nightAt, setHour, sky, startSky } from "@/lib/sky";
import { pluck } from "@/lib/sound";
import { startStars, takeStar, type StarId } from "@/lib/stars";
import { lite, onStage } from "@/lib/stage";
import { connect } from "@/lib/world/link";
import type { View, World as Scene } from "@/lib/world/scene";
import { landing, poseOf, type Pose, type V } from "@/lib/world/stops";

type Mark = { top: number; end: number; from: number; to: number; pose: Pose; shift: [number, number] };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mix3 = (a: V, b: V, k: number): V => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const smoother = (k: number) => k * k * k * (k * (k * 6 - 15) + 10);
const far = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const copy = (v: View): View => ({ p: [...v.p], l: [...v.l], star: [...v.star], size: v.size, dock: v.dock, who: [...v.who], shift: [...v.shift] });

const placed = (id: string | undefined) => { const p = poseOf(id); return innerWidth / innerHeight < 0.85 && p.near ? { ...p, who: p.near } : p; };

/** Where the subject sits in the window: beside the words on wide screens, above them on tall ones. */
const shiftFor = (side: string | undefined, lift = "0.36", slide = "0.36"): [number, number] => (innerWidth / innerHeight < 0.85 ? [0, side === "c" ? Number(lift === "0.36" ? 0.12 : lift) : Number(lift)] : side === "c" ? [0, 0] : [side === "l" ? -Number(slide) : Number(slide), 0]);

/** The studio behind every page. Scrolling walks between the page's stops; links fly between rooms. */
export function World() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const navigate = useNavigate();
  const go = useRef(navigate);
  const rescan = useRef(() => {});
  useEffect(() => { go.current = navigate; }, [navigate]);
  useEffect(() => { rescan.current(); const id = setTimeout(() => rescan.current(), 400); return () => clearTimeout(id); }, [pathname]);

  useEffect(() => {
    if (!motionOn()) return;
    const el = canvas.current!, root = document.documentElement;
    startSky(); startStars();
    let scene: Scene | null = null, dead = false, marks: Mark[] = [], dpr = Math.min(devicePixelRatio, lite() ? 1.5 : 1.75), slow = 0;
    let drops = 0, warm = 0, now: View | null = null, hid = true, flight: { a: View; b: View; k: number; time: number; arc: number; landed: boolean } | null = null;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, dx: 0, dy: 0, free: false, moved: false };

    const scan = () => {
      const h = innerHeight, y = scrollY;
      marks = [...document.querySelectorAll<HTMLElement>("[data-stop]")].map((s) => { const r = s.getBoundingClientRect(), top = r.top + y, a = top + h / 2, b = top + r.height - h / 2; return { top, end: top + r.height, from: a <= b ? a : (a + b) / 2, to: a <= b ? b : (a + b) / 2, pose: placed(s.dataset.stop), shift: shiftFor(s.dataset.side, s.dataset.lift, s.dataset.slide) }; });
    };
    rescan.current = scan;

    /** Where scrolling says to stand. */
    const goal = (): View => {
      const f = scrollY + innerHeight / 2;
      if (!marks.length) return { ...placed("lost"), shift: shiftFor("r") };
      let i = marks.findIndex((m) => f < m.from); if (i < 0) i = marks.length;
      const a = marks[Math.max(0, i - 1)], b = marks[Math.min(marks.length - 1, i)];
      const k = i === 0 || a === b ? 0 : smoother(Math.max(0, Math.min(1, ((f - a.to) / Math.max(1, b.from - a.to) - 0.12) / 0.76)));
      return { p: mix3(a.pose.p, b.pose.p, k), l: mix3(a.pose.l, b.pose.l, k), star: mix3(a.pose.star, b.pose.star, smoother(Math.min(1, k * 1.25))), size: mix(a.pose.size, b.pose.size, k), dock: mix(a.pose.dock, b.pose.dock, k), who: mix3(a.pose.who, b.pose.who, smoother(Math.min(1, k * 1.15))), shift: [mix(a.shift[0], b.shift[0], k), mix(a.shift[1], b.shift[1], k)] };
    };
    const inView = () => marks.some((m) => m.end > scrollY && m.top < scrollY + innerHeight);

    const tick = (time: number, delta: number) => {
      if (!scene) return;
      const dt = Math.min(0.05, delta / 1000), open = openFor();
      if (document.hidden) return;
      if (!flight && !inView()) { hid = true; return; }
      const want = goal();
      if (flight) {
        flight.k = Math.min(1, flight.k + dt / flight.time); const k = smoother(flight.k), { a, b } = flight;
        now = { p: mix3(a.p, b.p, k), l: mix3(a.l, b.l, k), star: mix3(a.star, b.star, Math.min(1, k * 1.1)), size: mix(a.size, b.size, k), dock: mix(a.dock, b.dock, k), who: mix3(a.who, b.who, Math.min(1, k * 1.06)), shift: [mix(a.shift[0], b.shift[0], k), mix(a.shift[1], b.shift[1], k)] };
        const up = Math.sin(Math.PI * k) * flight.arc; now.p[1] += up; now.l[1] += up * 0.35; now.who[1] += up * 0.55;
        if (flight.k === 1 && flight.landed) flight = null;
      } else if (!now || hid || far(now.p, want.p) > 70) now = copy(want);
      else { const e = 1 - Math.exp(-dt * 9); now = { p: mix3(now.p, want.p, e), l: mix3(now.l, want.l, e), star: want.star, size: mix(now.size, want.size, e), dock: mix(now.dock, want.dock, e), who: want.who, shift: [mix(now.shift[0], want.shift[0], e), mix(now.shift[1], want.shift[1], e)] }; }
      hid = false;
      pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 5)); pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 5));
      if (pointer.moved) {
        pointer.moved = false; const main = document.getElementById("main")!;
        if (headlineActive()) { if (pointer.free && openFor() > 0) main.dataset.cursor = "Jump"; else delete main.dataset.cursor; } else {
        const hit = pointer.free && !flight ? scene.hit(pointer.tx, pointer.ty) : scene.hit(9, 9);
        if (hit) main.dataset.cursor = hit.kind === "work" ? (hit.id === "next" ? "Yours" : "View") : hit.kind === "sky" ? (nightAt(sky.get()) > 0.5 ? "Day" : "Night") : hit.kind === "star" ? "Take" : hit.id === "traveller" ? "Jump" : "Press"; else if (pointer.free && !taught && document.querySelector("[data-entrance]")?.contains(document.elementFromPoint(((pointer.tx + 1) / 2) * innerWidth, ((1 - pointer.ty) / 2) * innerHeight))) main.dataset.cursor = "Hold"; else delete main.dataset.cursor;
        if (pointer.free) scene.push(pointer.tx, pointer.ty, pointer.dx, pointer.dy); }
      }
      // Walking in through the doors.
      // The home page stands still in its courtyard behind the headline. It is drawn a few times to be ready, then not until it shows.
      if (studioHidden() && ++warm > 6) return;
      const intro = open > 2600 ? 0 : document.querySelector('[data-stop="court"]') ? 0 : open > 0 ? Math.pow(1 - Math.min(1, open / 2600), 3) : 1, view = intro > 0.001 ? copy(now) : now;
      if (intro > 0.001) { view.p[2] += intro * 9; view.p[1] += intro * 1.2; }
      scene.render(view, time, dt, pointer.x, pointer.y);
      // Slower machines get fewer pixels rather than fewer frames.
      if (open > 4000 && delta < 200) { slow = slow * 0.96 + (delta > 22 ? 1 : 0) * 0.04; /* A phone in low-power mode never gets past 30 frames, so it gives up detail twice at most. */ const least = lite() ? 1 : 0.85; if (slow > 0.6 && dpr <= least && scene.plain()) slow = 0; else if (slow > 0.6 && dpr > least && drops++ < 5) { dpr = Math.max(least, dpr * 0.8); slow = 0; size(); } }
    };
    const size = () => { scene?.resize(el.clientWidth, el.clientHeight, dpr); scan(); };

    const move = (e: PointerEvent) => {
      const x = (e.clientX / innerWidth) * 2 - 1, y = 1 - (e.clientY / innerHeight) * 2;
      Object.assign(pointer, { dx: x - pointer.tx, dy: y - pointer.ty, tx: x, ty: y, moved: true, free: !(e.target as Element | null)?.closest?.("a,button,input,textarea,select,label,dialog,header,footer,[data-solid]") });
    };
    // Press and hold anywhere in the studio to fold it. A drag or a scroll is not a hold.
    let taught = false, wait = 0, heldAt = 0, startX = 0, startY = 0;
    const press = (e: PointerEvent) => { heldAt = 0; if (e.button || !scene || flight || headlineActive() || (e.target as Element).closest("a,button,input,textarea,select,label,dialog,header,footer,[data-solid]") || !(e.target as Element).closest("[data-stop]")) return; startX = e.clientX; startY = e.clientY; wait = window.setTimeout(() => { heldAt = performance.now(); taught = true; delete document.getElementById("main")!.dataset.cursor; setFold({ held: 1 }); root.dataset.held = ""; [0, 3, 5, 7].forEach((n, i) => setTimeout(() => pluck(n, 0.6), i * 90)); }, 230); };
    const letGo = () => { clearTimeout(wait); if (heldAt) { setFold({ held: 0 }); delete root.dataset.held; } };
    const drift = (e: PointerEvent) => { if (!heldAt && Math.hypot(e.clientX - startX, e.clientY - startY) > 9) clearTimeout(wait); };
    const menu = (e: Event) => { if (heldAt) e.preventDefault(); };
    const holds: [string, (e: never) => void][] = [["pointerdown", press], ["pointerup", letGo], ["pointercancel", letGo], ["blur", letGo], ["pointermove", drift], ["contextmenu", menu]];
    const click = (e: MouseEvent) => {
      if (heldAt) { heldAt = 0; return; }
      if (!scene || flight || headlineActive() || (e.target as Element).closest("a,button,input,textarea,select,label,dialog,header,footer,[data-solid]")) return;
      const hit = scene.hit((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
      if (hit?.kind === "work") go.current(hit.id === "next" ? "/contact" : `/work/${hit.id}`);
      else if (hit?.kind === "sky") { const day = { h: sky.get() ?? 12 }; gsap.to(day, { h: nightAt(day.h) > 0.5 ? (day.h > 12 ? 36 : 12) : 21, duration: 1.6, ease: "power2.inOut", onUpdate: () => setHour(day.h % 24) }); [7, 5, 3, 0].forEach((n, i) => setTimeout(() => pluck(n, 0.5), i * 120)); }
      else if (hit?.kind === "star") takeStar(hit.id as StarId, [e.clientX, e.clientY]);
      else if (hit) { if (hit.id === "web-apps") nudgeOrder(); scene.hop(hit.id); pluck(e.clientX / 90, 0.8); }
    };

    const family = getComputedStyle(root).getPropertyValue("--font-anybody").trim() || "sans-serif";
    waitFor(document.fonts.load(`800 60px ${family}`, "KAVIQ").catch(() => {}).then(() => Promise.race([showing, new Promise((r) => setTimeout(r, 6000))])).then(() => import("@/lib/world/scene")).then(async ({ createWorld }) => {
      if (dead) return;
      const made = createWorld(el, family); if (!made) { root.dataset.world = "off"; return; }
      made.setName(brandName()); made.resize(el.clientWidth, el.clientHeight, dpr); await made.warm(); if (dead) return;
      scene = made; scan();
      connect({
        choose: (ids) => made.pick(ids), party: () => made.party(), photograph: () => made.photograph(),
        release: () => { if (flight) flight.landed = true; },
        fly: (path) => new Promise((done) => {
          const from = now ?? goal(), to: View = { ...placed(landing(path)), shift: path === "/" ? shiftFor("c") : path.startsWith("/work/") ? shiftFor("r") : shiftFor("r", undefined, "0.46") }, d = far(from.p, to.p);
          flight = { a: copy(from), b: copy(to), k: 0, time: Math.min(2.5, 1.15 + d / 130), arc: d < 14 ? 0 : Math.min(17, 3 + d * 0.13), landed: false };
          setTimeout(done, flight.time * 520);
        }),
      });
    }).catch((e) => { if (!dead) root.dataset.world = "off"; throw e; }));
    el.addEventListener("webglcontextlost", () => { root.dataset.world = "off"; });
    const ro = new ResizeObserver(scan); ro.observe(document.body); const offName = onBrand(() => scene?.setName(brandName()));
    const offStage = onStage(el, size); window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("click", click); gsap.ticker.add(tick); holds.forEach(([n, f]) => window.addEventListener(n, f as EventListener));
    return () => { dead = true; connect(null); ro.disconnect(); offName(); gsap.ticker.remove(tick); letGo(); holds.forEach(([n, f]) => window.removeEventListener(n, f as EventListener)); offStage(); window.removeEventListener("pointermove", move); window.removeEventListener("click", click); scene?.dispose(); scene = null; };
  }, []);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-0 h-full w-full pointer-coarse:h-lvh still:hidden" />;
}
