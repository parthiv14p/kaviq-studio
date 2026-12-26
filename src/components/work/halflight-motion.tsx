"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";

/** The Halflight title sequence, running live rather than as a video file. */
export function HalflightMotion() {
  const [paused, setPaused] = useState(false);
  const word = "grid absolute inset-0 place-items-center font-display text-[13.5cqw] font-light uppercase tracking-[-0.04em]";
  return (
    <figure>
      <div className="on-navy @container relative aspect-video overflow-hidden">
        <div className="beam absolute inset-0" style={{ animationPlayState: paused ? "paused" : "running" }} role="img" aria-label="A beam of light crosses the dark, revealing the word Halflight as it passes">
          <span aria-hidden className={`${word} opacity-10`}>Halflight</span>
          <div aria-hidden className="lit absolute inset-0 bg-cream text-navy"><span className={word}>Halflight</span></div>
        </div>
        <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Play title sequence" : "Pause title sequence"} className="absolute right-3 bottom-3 grid size-12 place-items-center border border-cream bg-navy text-cream not-live:hidden">
          {paused ? <Play strokeWidth={1.5} className="size-5" /> : <Pause strokeWidth={1.5} className="size-5" />}
        </button>
      </div>
      <figcaption className="mt-3 text-sm">Title sequence, seven-second loop</figcaption>
    </figure>
  );
}
