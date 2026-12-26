import type { Metadata } from "next";
import Image from "next/image";
import { ClosingCta } from "@/components/layout/closing-cta";
import { PageIntro } from "@/components/layout/page-intro";
import { Manifesto } from "@/components/motion/manifesto";
import { RevealImage, RevealText } from "@/components/motion/reveal";
import { BrandSymbol, Wordmark } from "@/components/ui/symbol";

export const metadata: Metadata = {
  title: "About", description: "KAVIQ is an independent creative studio driven by ideas, experimentation, and the belief that every brand deserves a distinctive identity.", alternates: { canonical: "/about" },
};

const approach = [
  ["Listen before drawing.", "The first conversation is about the people a brand serves. Style comes later, once there is something for it to say."],
  ["Find one idea.", "A single thought that can be explained in a sentence, and is strong enough to shape every piece that follows."],
  ["Push it, then edit.", "We explore widely and remove generously. What remains has to earn its place."],
];
const values = [
  ["Clarity", "If it needs explaining, it is not finished."],
  ["Craft", "Spacing, timing and finish are where trust is built."],
  ["Curiosity", "Experiments keep the work from repeating itself."],
  ["Candour", "Honest advice, including when the answer is to do less."],
];

const palette = [
  ["Navy", "#172137", "bg-navy text-cream"], ["Cream", "#F0EBD9", "bg-cream text-navy"], ["Blue grey", "#A6AEC0", "bg-mist text-navy"], ["Steel blue", "#64738D", "bg-steel text-light"],
];

export default function AboutPage() {
  return (
    <>
      <PageIntro stop="about" title="We are KAVIQ.">KAVIQ is an independent creative studio driven by ideas, experimentation, and the belief that every brand deserves a distinctive identity.</PageIntro>
      <div data-solid className="on-cream relative">
      <RevealImage className="h-[clamp(20rem,52vw,50rem)]" drift={8}>
        <Image src="/media/common-thread/cover.webp" alt="Navy and cream ribbons woven together, from the Common Thread concept" width={2200} height={1500} sizes="100vw" quality={85} preload className="size-full object-cover" />
      </RevealImage>

      <section className="grid-12 gap-y-12 px-gutter py-section max-lg:block max-lg:space-y-10" aria-labelledby="philosophy">
        <h2 id="philosophy" className="text-xl lg:col-span-2 lg:pt-3">Our philosophy</h2>
        <div className="lg:col-span-10">
          <RevealText className="font-display text-display">Simplicity is powerful.<br /> Details matter.<br /> Creativity has no boundaries.</RevealText>
          <RevealText className="mt-10 max-w-[28em] text-lead lg:mt-16 lg:ml-[33.3%]">We focus on creating thoughtful visual communication that combines aesthetics with purpose.</RevealText>
        </div>
      </section>

      <section className="px-gutter pb-section" aria-labelledby="approach">
        <RevealText as="h2" id="approach" className="mb-10 text-display lg:mb-16">How we approach it</RevealText>
        {approach.map(([title, text]) => (
          <div key={title} className="grid gap-3 border-t-2 border-navy py-7 lg:grid-cols-12 lg:gap-8 lg:py-10">
            <h3 className="text-title lg:col-span-6">{title}</h3><p className="max-w-[32em] text-lead lg:col-span-5 lg:col-start-8">{text}</p>
          </div>
        ))}
      </section>

      <section className="on-navy px-gutter py-section" aria-labelledby="manifesto">
        <h2 id="manifesto" className="mb-12 text-xl lg:mb-20">Studio manifesto</h2>
        <Manifesto />
      </section>

      <section className="px-gutter py-section" aria-labelledby="values">
        <div className="grid-12 gap-y-12 max-lg:block max-lg:space-y-10">
          <RevealText as="h2" id="values" className="text-display lg:col-span-5">What we value</RevealText>
          <dl className="lg:col-span-6 lg:col-start-7">
            {values.map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1 border-t border-navy/30 py-6 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
                <dt className="font-display text-title">{k}</dt><dd className="sm:w-[19em]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="pb-section" aria-labelledby="identity">
        <div className="grid-12 mb-12 px-gutter max-lg:block lg:mb-16">
          <RevealText as="h2" id="identity" className="text-display lg:col-span-7">Our own identity</RevealText>
          <p className="mt-6 max-w-[30em] text-lead lg:col-span-5 lg:mt-2">One line sweeps out on an orbit, two forms unfold from it, and a star marks where it is heading: an idea on its way to becoming something. Navy gives it depth, cream gives it a voice.</p>
        </div>
        <div className="grid lg:h-[clamp(30rem,56vw,52rem)] lg:grid-cols-12 lg:grid-rows-2">
          <div className="on-cream grid place-items-center py-16 lg:col-span-6 lg:row-span-2"><BrandSymbol title="KAVIQ symbol" className="w-[min(64%,30rem)]" /></div>
          <div className="grid place-items-center border-y border-navy/30 bg-light py-16 text-[clamp(4rem,10vw,10rem)] leading-none lg:col-span-6 lg:py-0"><Wordmark /></div>
          <ul className="grid grid-cols-2 lg:col-span-6 lg:grid-cols-4">
            {palette.map(([name, hex, style]) => (
              <li key={hex} className={`flex min-h-44 flex-col justify-between p-5 ${style}`}><span className="font-medium">{name}</span><span className="text-sm">{hex}</span></li>
            ))}
          </ul>
        </div>
      </section>
      </div>
      <ClosingCta />
    </>
  );
}
