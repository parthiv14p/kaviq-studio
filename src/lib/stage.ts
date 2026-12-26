"use client";

/** Phones and tablets: the same scenes with smaller shadows and mirrors, so they run smoothly. */
export const lite = () => matchMedia("(pointer: coarse)").matches && Math.min(innerWidth, innerHeight) < 1100;

/**
 * Tells when a canvas really changes size. Phone browsers report a resize every time their address bar slides away;
 * the canvases are as tall as the largest viewport, so those reports change nothing and must not rebuild anything mid-scroll.
 */
export function onStage(canvas: HTMLCanvasElement, fn: () => void) {
  let w = canvas.clientWidth, h = canvas.clientHeight;
  const look = () => { if (canvas.clientWidth === w && canvas.clientHeight === h) return; w = canvas.clientWidth; h = canvas.clientHeight; fn(); };
  window.addEventListener("resize", look); return () => window.removeEventListener("resize", look);
}
