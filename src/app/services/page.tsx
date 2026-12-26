import type { Metadata } from "next";
import { ClosingCta } from "@/components/layout/closing-cta";
import { PageIntro } from "@/components/layout/page-intro";
import { RevealText } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { ProjectTile } from "@/components/work/project-tile";
import { Label, Stop } from "@/components/world/stop";
import { projects } from "@/content/projects";
import { services } from "@/content/services";

export const metadata: Metadata = {
  title: "Services", description: "Brand identity, software development, web development, graphic design, social media design, motion graphics and reels.", alternates: { canonical: "/services" },
};
const shown = ["pahar", "aangan"].map((s) => projects.find((p) => p.slug === s)!);

export default function ServicesPage() {
  return (
    <>
      <PageIntro boxed stop="shop" title="Creative thinking. Distinctive execution.">Seven disciplines, one studio. Take a single piece or let us carry an idea across all of them.</PageIntro>
      {services.map((s, i) => {
        const side = i % 2 ? "l" : "r";
        return (
          <Stop key={s.id} id={`make-${s.id}`} side={side} htmlId={s.id} aria-labelledby={`${s.id}-title`} className="max-lg:pt-[50svh] lg:py-24 live:lg:min-h-[115svh]">
            <Label side={side}>
              <h2 id={`${s.id}-title`} className="text-title">{s.title}</h2>
              <p className="mt-4 text-lead">{s.intro}</p>
              <ul className="mt-6">{s.items.map((item) => <li key={item} className="border-t border-navy/25 py-2 last:border-b">{item}</li>)}</ul>
              <div className="mt-7"><ButtonLink href={`/contact?service=${s.id}`}>{s.cta}</ButtonLink></div>
            </Label>
          </Stop>
        );
      })}
      <section data-solid aria-labelledby="in-the-work" className="on-cream relative px-gutter py-section">
        <RevealText as="h2" id="in-the-work" className="mb-12 max-w-[9em] text-display uppercase lg:mb-16">See it in the work</RevealText>
        <div className="grid gap-x-8 gap-y-14 lg:grid-cols-2">
          {shown.map((p) => <ProjectTile key={p.slug} project={p} frame="h-[clamp(19rem,36vw,36rem)]" sizes="(min-width: 64rem) 50vw, 100vw" />)}
        </div>
        <div className="mt-14"><ButtonLink href="/work" arrow="in">See all work</ButtonLink></div>
      </section>
      <ClosingCta />
    </>
  );
}
