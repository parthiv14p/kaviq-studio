"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { RevealImage } from "@/components/motion/reveal";
import { useScroll } from "@/components/motion/smooth-scroll";
import type { Shot } from "@/content/projects";

const spans: Record<Shot["span"], string> = { full: "lg:col-span-12", wide: "lg:col-span-7", narrow: "lg:col-span-5", half: "lg:col-span-6" };

/** Project images on an editorial grid. Any image opens full screen, with arrow-key and swipe navigation. */
export function Gallery({ shots, lead }: { shots: Shot[]; lead?: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const touch = useRef(0);
  const scroll = useScroll();
  const shot = index === null ? null : shots[index];
  const step = (d: number) => setIndex((i) => ((i ?? 0) + d + shots.length) % shots.length);
  const open = (i: number) => { setIndex(i); dialog.current?.showModal(); scroll.stop(); };
  const keys = (e: KeyboardEvent) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
  const control = "grid size-12 place-items-center border border-navy/50 transition-colors duration-300 hover:bg-navy hover:text-cream";

  return (
    <section aria-label="Project gallery" className="px-gutter">
      <div className="grid-12 items-start gap-y-[clamp(1rem,1.7vw,2rem)] max-lg:grid-cols-1">
        {lead && <div className="lg:col-span-12">{lead}</div>}
        {shots.map((s, i) => (
          <button key={s.src} type="button" onClick={() => open(i)} data-cursor="Expand" aria-label={`View full screen: ${s.alt}`} className={`block w-full ${spans[s.span]}`}>
            <RevealImage drift={0}>
              <Image src={s.src} alt="" width={s.w} height={s.h} quality={85} sizes={s.span === "full" ? "100vw" : "(min-width: 64rem) 55vw, 100vw"} className="h-auto w-full" />
            </RevealImage>
          </button>
        ))}
      </div>

      <dialog
        ref={dialog} aria-label="Image viewer" onKeyDown={keys} onClose={() => { setIndex(null); scroll.start(); }}
        onTouchStart={(e) => { touch.current = e.changedTouches[0].clientX; }}
        onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); }}
        className="on-cream m-0 h-dvh max-h-none w-full max-w-none opacity-0 transition-[opacity,display,overlay] transition-discrete duration-400 open:opacity-100 starting:open:opacity-0"
      >
        {shot && (
          <div className="flex h-full flex-col gap-4 p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <p aria-live="polite">{index! + 1} of {shots.length}</p>
              <button type="button" onClick={() => dialog.current?.close()} aria-label="Close image viewer" className={control}><X strokeWidth={1.5} className="size-6" /></button>
            </div>
            <div className="relative min-h-0 flex-1"><p aria-hidden className="absolute inset-0 grid place-items-center text-sm">Loading image</p><Image key={shot.src} src={shot.src} alt={shot.alt} fill loading="eager" sizes="100vw" quality={85} className="on-cream object-contain" /></div>
            <div className="flex items-end justify-between gap-6">
              <p className="max-w-[40em] text-sm">{shot.alt}</p>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => step(-1)} aria-label="Previous image" className={control}><ArrowLeft strokeWidth={1.5} className="size-6" /></button>
                <button type="button" onClick={() => step(1)} aria-label="Next image" className={control}><ArrowRight strokeWidth={1.5} className="size-6" /></button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
