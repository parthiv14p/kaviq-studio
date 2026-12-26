"use client";

import { Download } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { MAX_POINTS, MAX_STROKES, drawing, examples, sketching, type Stroke } from "@/lib/drawing";
import { savePoster } from "@/lib/poster";
import { pluck } from "@/lib/sound";

const W = 300, H = 200;
const path = (s: Stroke) => (s.length === 1 ? `M${s[0]}l.01 0` : `M${s.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}`);

/** Draw here and the four landings of the stairs build it: a sketch, a frame, loose pieces, a finished sculpture. */
export function DrawingPad() {
  const strokes = drawing.use(), svg = useRef<SVGSVGElement>(null);
  const [line, setLine] = useState<Stroke | null>(null);
  const turn = useRef(0);
  const full = strokes.length >= MAX_STROKES;
  const at = (e: PointerEvent): [number, number] => { const r = svg.current!.getBoundingClientRect(); return [Math.max(4, Math.min(W - 4, ((e.clientX - r.left) / r.width) * W)), Math.max(4, Math.min(H - 4, ((e.clientY - r.top) / r.height) * H))]; };
  const down = (e: PointerEvent) => { if (e.button || full) return; e.currentTarget.setPointerCapture(e.pointerId); setLine([at(e)]); };
  const move = (e: PointerEvent) => { if (!line) return; const p = at(e), q = line[line.length - 1]; if (line.length < MAX_POINTS && Math.hypot(p[0] - q[0], p[1] - q[1]) > 5) { setLine([...line, p]); sketching.set([...strokes, [...line, p]]); pluck(Math.round((H - p[1]) / 14), 0.3); } };
  const up = () => { if (line) drawing.set([...strokes, line]); sketching.set(null); setLine(null); };
  const show = () => { drawing.set(examples[turn.current++ % examples.length]); [0, 4, 7].forEach((n, i) => setTimeout(() => pluck(n, 0.6), i * 90)); };
  const sample = !!strokes.length && examples.includes(strokes);
  const button = "min-h-10 border-2 border-navy px-3 text-sm font-semibold transition-colors duration-200 enabled:hover:bg-navy enabled:hover:text-cream disabled:cursor-not-allowed disabled:opacity-45";
  return (
    <div className="mt-6 still:hidden">
      <p className="font-semibold">Your turn. Draw anything.</p>
      <div className="relative mt-2">
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={strokes.length ? "Your drawing" : "An empty drawing pad"} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { sketching.set(null); setLine(null); }} className={`block w-full touch-none border-2 border-navy bg-cream select-none ${full ? "cursor-not-allowed" : "cursor-crosshair"}`}>
          {[...strokes, ...(line ? [line] : [])].map((s, i) => <path key={i} d={path(s)} className="fill-none stroke-navy" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />)}
        </svg>
        {!strokes.length && !line && <p aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center px-6 text-center text-navy/70">A letter, a cat, a logo you have in mind</p>}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" disabled={!strokes.length} onClick={() => drawing.set(strokes.slice(0, -1))} className={button}>Undo</button>
        <button type="button" disabled={!strokes.length} onClick={() => drawing.set([])} className={button}>Clear</button>
        {(!strokes.length || sample) && <button type="button" onClick={show} className={button}>{sample ? "Draw another" : "Draw one for me"}</button>}
      </div>
      <p aria-live="polite" className="mt-3 text-sm">{full ? "The pad is full, and that is plenty to build from. Keep walking." : strokes.length ? "Now walk up the stairs. At the top it blows up like a balloon." : "We build it beside you while you draw."}</p>
    </div>
  );
}

/** Saves the finished sculpture as a poster. */
function Poster() {
  const [state, setState] = useState<"" | "busy" | "saved" | "failed">("");
  const save = async () => { setState("busy"); const ok = await savePoster().catch(() => false); setState(ok ? "saved" : "failed"); };
  return (
    <div className="mt-5 still:hidden">
      <button type="button" disabled={state === "busy"} onClick={save} className="inline-flex min-h-12 items-center gap-2 bg-navy px-5 font-semibold text-cream transition-colors duration-200 hover:bg-deep"><Download aria-hidden className="size-5" />Keep it as a poster</button>
      <p aria-live="polite" className="mt-2 text-sm">{state === "saved" ? "Saved to your downloads." : state === "failed" ? "The poster could not be made here. Try again, or take a screenshot." : ""}</p>
    </div>
  );
}

/** One extra line on the later landings, once there is a drawing to talk about. */
export function DrawingNote({ step }: { step: number }) {
  if (!drawing.use().length || !step) return null;
  return <><p className="mt-4 border-t border-navy/25 pt-4 font-semibold still:hidden">{["", "Your drawing now has a structure.", "Your drawing, in solid pieces.", "This began as your drawing. Imagine what we could do with your brand."][step]}</p>{step === 3 && <Poster />}</>;
}
