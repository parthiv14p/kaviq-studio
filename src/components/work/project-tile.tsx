import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { TransitionLink } from "@/components/motion/transition";
import { statusLabel, type Project } from "@/content/projects";
import { LiquidMedia } from "./liquid-media";

/** A project as a full image. Touching it with the pointer melts it into a second frame from the project. */
export function ProjectTile({ project: p, frame, sizes, eager, headingLevel: H = "h3" }: { project: Project; frame: string; sizes: string; eager?: boolean; headingLevel?: "h2" | "h3" }) {
  const second = p.gallery[0];
  return (
    <article>
      <TransitionLink href={`/work/${p.slug}`} data-cursor="View" draggable={false} className="group block">
        <LiquidMedia frame={frame}>
          <Image src={p.cover.src} alt={p.cover.alt} fill sizes={sizes} quality={85} loading={eager ? "eager" : "lazy"} className="object-cover" />
          <Image src={second.src} alt="" fill sizes={sizes} className="object-cover transition-[clip-path] duration-900 ease-ribbon [clip-path:inset(100%_0_0_0)] group-focus-visible:[clip-path:inset(0)] not-live:pointer-fine:group-hover:[clip-path:inset(0)]" />
        </LiquidMedia>
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6">
          <H className="text-title whitespace-nowrap max-sm:whitespace-normal">
            {p.title}
            <ArrowUpRight aria-hidden strokeWidth={1.5} className="ml-2 inline size-[0.7em] -translate-x-3 translate-y-3 opacity-0 transition duration-500 ease-settle group-hover:translate-0 group-hover:opacity-100 group-focus-visible:translate-0 group-focus-visible:opacity-100" />
          </H>
          <p className="shrink-0 text-sm">{p.category}, {p.year}</p>
        </div>
        <p className="mt-1 max-w-[34em]">{p.short}</p>
        <p className="mt-2 text-sm opacity-75">{statusLabel(p)}<span className="sr-only">. View project.</span></p>
      </TransitionLink>
    </article>
  );
}
