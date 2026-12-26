"use client";

import { SPARK } from "@/lib/logo";
import { found, takeStar, type StarId } from "@/lib/stars";

/** The same star for keyboards and for the still version. In the moving studio it stays out of sight until it has focus. */
export function HiddenStar({ id }: { id: StarId }) {
  if (found.use().includes(id)) return null;
  return (
    <button type="button" data-solid onClick={() => takeStar(id)} className={`sr-only z-20 bg-light text-navy focus-visible:not-sr-only focus-visible:absolute! focus-visible:top-28 focus-visible:right-32 focus-visible:p-4! still:not-sr-only still:absolute! still:p-2! ${id === "court" ? "still:top-[21svh] still:right-5" : "still:top-24 still:left-5"}`}>
      <span className="flex items-center gap-2 font-semibold"><svg viewBox="-10 -10 20 20" aria-hidden className="size-6"><path d={SPARK} className="fill-current" /></svg><span className="still:sr-only">Take the hidden star</span></span>
    </button>
  );
}
