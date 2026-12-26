import { LOGO_BOX, LOGO_STAR, LOGO_SWEEP, LOGO_WING } from "@/lib/logo";

/** The KAVIQ symbol. Takes its colour from the text around it. */
export function BrandSymbol({ className, title, ...box }: { className?: string; title?: string; x?: number; y?: number; width?: number; height?: number }) {
  const parts = [LOGO_WING, LOGO_SWEEP, LOGO_STAR];
  return (
    <svg viewBox={LOGO_BOX} {...box} className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <g fill="currentColor">{parts.map((d) => <path key={d} d={d} />)}</g>
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={`font-display font-extrabold! ${className ?? ""}`}>
      KAVIQ<sup className="ml-[0.08em] align-super text-[0.42em] font-bold">®</sup>
    </span>
  );
}
