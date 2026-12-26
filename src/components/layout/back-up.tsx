"use client";

import type { ReactNode } from "react";
import { useScroll } from "@/components/motion/smooth-scroll";

export function BackUp({ className, children }: { className?: string; children: ReactNode }) {
  const scroll = useScroll();
  return <button type="button" className={className} onClick={() => { scroll.to(0); document.getElementById("main")?.focus({ preventScroll: true }); }}>{children}</button>;
}
