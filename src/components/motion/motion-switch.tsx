"use client";

import { useSyncExternalStore } from "react";

const KEY = "kaviq-motion-choice";
const none = () => () => {};
const useMotionState = () => useSyncExternalStore(none, () => document.documentElement.dataset.motion ?? "on", () => "on");

function setMotion(value: "on" | "off") {
  try { localStorage.setItem(KEY, value); sessionStorage.removeItem("kaviq"); } catch {}
  // Scenes are laid out differently with motion on, so start the page fresh.
  location.reload();
}

/** Footer control. Also the way to pause everything that moves. */
export function MotionSwitch({ className }: { className?: string }) {
  const on = useMotionState() === "on";
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => setMotion(on ? "off" : "on")} className={`inline-flex items-center gap-3 py-1 ${className ?? ""}`}>
      <span>Motion</span>
      <span aria-hidden className="relative h-6 w-11 border border-current"><span className={`absolute inset-y-1 w-4 bg-current ${on ? "right-1" : "left-1"}`} /></span>
      <span aria-hidden>{on ? "On" : "Off"}</span>
    </button>
  );
}
