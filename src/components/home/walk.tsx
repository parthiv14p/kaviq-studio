import { DrawingNote, DrawingPad } from "@/components/home/drawing-pad";
import { FoldRoom } from "@/components/home/fold-room";
import { NextWall } from "@/components/home/next-wall";
import { OrderDesk } from "@/components/home/order-desk";
import { SiteBuilder } from "@/components/home/site-builder";
import { RevealText } from "@/components/motion/reveal";
import { TransitionLink } from "@/components/motion/transition";
import { ButtonLink } from "@/components/ui/button";
import { HiddenStar } from "@/components/studio/hidden-star";
import { Label, Stop } from "@/components/world/stop";
import { projects, statusLabel } from "@/content/projects";
import { services } from "@/content/services";

/** The heading of each room stands in the studio as real letters; this keeps it in the document too. */
function Doorway({ stop, id, htmlId, tall = false, children }: { stop: string; id: string; htmlId: string; tall?: boolean; children: string }) {
  return <Stop id={stop} side="c" htmlId={htmlId} aria-labelledby={id} className={tall ? "live:min-h-[270svh]" : "live:min-h-[125svh]"}><h2 id={id} className="sr-only">{children}</h2></Stop>;
}

export function Gallery() {
  return (
    <>
      <Doorway stop="word-works" id="selected-works" htmlId="selected">Selected works.</Doorway>
      {projects.map((p, i) => {
        const side = i % 2 ? "r" : "l";
        return (
          <Stop key={p.slug} id={`work-${p.slug}`} side={side} as="div">
            {p.slug === "kora" && <HiddenStar id="gallery" />}
            <Label side={side}>
              <h3 className="text-title">{p.title}</h3>
              <p className="mt-1 text-sm font-semibold">{p.category}, {p.year}. {statusLabel(p)}</p>
              <p className="mt-4">{p.short}</p>
              <p className="mt-5"><TransitionLink href={`/work/${p.slug}`} className="link font-semibold">View project<span className="sr-only">: {p.title}</span></TransitionLink></p>
              {i === projects.length - 1 && <div className="mt-7"><ButtonLink href="/work" arrow="in">See all work</ButtonLink></div>}
            </Label>
          </Stop>
        );
      })}
      <NextWall side={projects.length % 2 ? "r" : "l"} />
    </>
  );
}

export function Workshop() {
  return (
    <>
      <FoldRoom><Doorway stop="word-create" id="what-we-create" htmlId="create" tall>What we create.</Doorway></FoldRoom>
      {services.map((s, i) => {
        const side = i % 2 ? "l" : "r", desk = s.id === "web-apps";
        // Software and websites show themselves working.
        if (s.id === "digital-experiences") return <SiteBuilder key={s.id} title={s.title} short={s.short} href={`/services#${s.id}`} side={side} />;
        return (
          <Stop key={s.id} id={`make-${s.id}`} side={side} as="div" data-slide={desk ? "0.45" : undefined} data-lift={desk ? "0.42" : undefined} className={desk ? "max-lg:pt-[50svh] live:min-h-[130svh]" : "live:min-h-[84svh]"}>
            {s.id === "motion-graphics" && <HiddenStar id="workshop" />}
            <Label side={side} className={desk ? "lg:mr-[5vw]! lg:w-[min(40rem,43vw)]!" : ""}>
              <h3 className="text-title">{s.title}</h3>
              <p className={desk ? "mt-4 live:max-lg:hidden" : "mt-4"}>{s.short}</p>
              {desk && <OrderDesk />}
              <p className="mt-5"><TransitionLink href={`/services#${s.id}`} className="link font-semibold">About {s.title.toLowerCase()}</TransitionLink></p>
            </Label>
          </Stop>
        );
      })}
    </>
  );
}

export function Tower() {
  return (
    <>
      <Doorway stop="word-purpose" id="purpose" htmlId="studio">Creativity with purpose.</Doorway>
      <Stop id="tower" side="r" as="div" className="live:min-h-[130svh]">
        <HiddenStar id="tower" />
        <Label side="r">
          <RevealText className="text-lead">We believe great design is more than appearance. It is about creating a meaningful connection between a brand and its audience.</RevealText>
          <RevealText className="mt-5">At KAVIQ, we combine strategic thinking, creative direction, and visual storytelling to build experiences that leave an impression.</RevealText>
          <div className="mt-7"><ButtonLink href="/about" arrow="in">About the studio</ButtonLink></div>
        </Label>
      </Stop>
    </>
  );
}

const steps = [
  ["Discover", "Understand the brand, audience, and vision."], ["Define", "Establish the creative direction and strategy."],
  ["Design", "Transform ideas into visual experiences."], ["Deliver", "Refine, finalise, and deliver the creative work."],
];
export function Stairs() {
  return (
    <>
      <Doorway stop="word-process" id="process-title" htmlId="process">From idea to impact.</Doorway>
      <ol>
        {steps.map(([title, text], i) => {
          const side = i % 2 ? "r" : "l";
          return (
            <li key={title}>
              <Stop id={`step-${i + 1}`} side={side} as="div" className={i ? "" : "max-lg:pt-[48svh] live:min-h-[125svh]"}>
                {i === 3 && <HiddenStar id="stairs" />}
                <Label side={side}><p aria-hidden className="font-display text-display">0{i + 1}</p><h3 className="mt-3 text-title">{title}</h3><p className="mt-3 text-lead">{text}</p>{i ? <DrawingNote step={i} /> : <DrawingPad />}</Label>
              </Stop>
            </li>
          );
        })}
      </ol>
    </>
  );
}
