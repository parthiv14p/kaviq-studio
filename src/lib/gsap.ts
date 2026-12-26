"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, useGSAP);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/** Motion is decided before first paint (see layout): on, unless the visitor has switched it off in the footer. */
export const motionOn = () => typeof document !== "undefined" && document.documentElement.dataset.motion === "on";

/** Runs an animation setup only when motion is on, optionally limited to a media query. Call inside useGSAP. */
export function whenMotion(setup: () => void | (() => void), query = "all") {
  if (motionOn()) gsap.matchMedia().add(query, setup);
}

export const DESKTOP = "(min-width: 64rem)";
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";
export { gsap, ScrollTrigger, SplitText, Flip, useGSAP };
