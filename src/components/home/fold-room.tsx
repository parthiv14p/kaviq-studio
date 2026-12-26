"use client";

import { useRef, type ReactNode } from "react";
import { fold, setFold } from "@/lib/fold";
import { ScrollTrigger, useGSAP, whenMotion } from "@/lib/gsap";

/** While this doorway scrolls by, the studio ahead rolls up over your head and back down again. */
export function FoldRoom({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null), held = fold.use().held > 0;
  useGSAP(() => {
    whenMotion(() => {
      const show = (p: number) => setFold({ scroll: p <= 0 || p >= 1 ? 0 : Math.pow(Math.sin(Math.PI * p), 0.8) });
      const st = ScrollTrigger.create({ trigger: root.current, start: "top 10%", end: "bottom bottom", onUpdate: (s) => show(s.progress), onRefresh: (s) => show(s.progress) });
      return () => { st.kill(); setFold({ scroll: 0, held: 0 }); };
    });
  }, { scope: root });
  return (
    <div ref={root} className="relative">
      {children}
      <div className="pointer-events-none absolute inset-0 still:hidden">
        <div className="sticky top-0 flex h-svh items-end justify-center pb-8 max-lg:pb-20 lg:pb-40">
          <div data-solid className="label pointer-events-auto flex flex-wrap items-center gap-x-6 gap-y-2 py-3! max-lg:mx-gutter">
            <p className="font-semibold"><span className="hidden pointer-fine:inline">Press and hold anywhere to fold the studio.</span><span className="pointer-fine:hidden">Hold a finger on the studio to fold it.</span></p>
            <button type="button" aria-pressed={held} onClick={() => setFold({ held: held ? 0 : 1 })} className="link min-h-10 font-semibold">{held ? "Unfold it" : "Fold it for me"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
