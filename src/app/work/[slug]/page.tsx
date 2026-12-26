import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { RevealImage, RevealText } from "@/components/motion/reveal";
import { TransitionLink } from "@/components/motion/transition";
import { ButtonLink } from "@/components/ui/button";
import { Label, Stop } from "@/components/world/stop";
import { Gallery } from "@/components/work/gallery";
import { HalflightMotion } from "@/components/work/halflight-motion";
import { getProject, projects, statusLabel } from "@/content/projects";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  return { title: `${p.title}, ${p.category.toLowerCase()}`, description: p.short, alternates: { canonical: `/work/${p.slug}` }, openGraph: { images: [{ url: p.cover.src, width: p.cover.w, height: p.cover.h, alt: p.cover.alt }] } };
}

export default async function ProjectPage({ params }: Props) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const story = [["The creative challenge", p.challenge], ["The creative direction", p.direction]];

  return (
    <article>
      <Stop id={`work-${p.slug}`} as="header" side="r" still={false} className="pt-28 still:min-h-0! still:pb-10">
        <Label side="r">
          <RevealText as="h1" className="text-[clamp(2.2rem,5.4vw,5.6rem)] leading-[0.95]">{p.title}</RevealText>
          <RevealText className="mt-5 text-lead" delay={0.15}>{p.short}</RevealText>
          <p className="mt-6 border-t-2 border-navy pt-4 text-sm font-semibold">{p.category}, {p.year}<br />{statusLabel(p)}{p.status === "concept" && ". Self-initiated, not commissioned."}</p>
        </Label>
      </Stop>
      <div data-solid className="on-cream relative">
      <RevealImage className="h-[clamp(20rem,58vw,56rem)]" drift={8}>
        <Image src={p.cover.src} alt={p.cover.alt} width={p.cover.w} height={p.cover.h} sizes="100vw" quality={85} preload className="size-full object-cover" />
      </RevealImage>

      <div className="grid-12 gap-y-16 px-gutter py-section max-lg:block max-lg:space-y-14">
        <section className="lg:col-span-8">
          <h2 className="sr-only">Project overview</h2>
          <RevealText className="text-title leading-[1.25]! font-semibold">{p.overview}</RevealText>
        </section>
        <section className="lg:col-span-4 lg:col-start-9 lg:row-start-2">
          <h2 className="border-t-2 border-navy pt-4 text-xl">Final deliverables</h2>
          <ul className="mt-5 space-y-1.5">{p.deliverables.map((d) => <li key={d}>{d}</li>)}</ul>
        </section>
        {story.map(([title, text]) => (
          <section key={title} className="lg:col-span-4 lg:row-start-2">
            <h2 className="border-t-2 border-navy pt-4 text-xl">{title}</h2>
            <p className="mt-5 max-w-[34em]">{text}</p>
          </section>
        ))}
      </div>

      <Gallery shots={p.gallery} lead={p.motion ? <HalflightMotion /> : undefined} />

      <div className="flex flex-col items-start justify-between gap-8 px-gutter py-section lg:flex-row lg:items-center">
        <RevealText as="p" className="max-w-[17em] font-display text-title">Thinking about something along these lines?</RevealText>
        <ButtonLink href={`/contact?service=${p.service}`}>Start a project</ButtonLink>
      </div>

      <nav aria-label="Next project">
        <TransitionLink href={`/work/${next.slug}`} data-cursor="Next" className="on-navy group grid items-center gap-8 px-gutter py-16 lg:grid-cols-12 lg:py-24">
          <span className="lg:col-span-6"><span className="block text-lead font-semibold">Next project</span><span className="mt-3 block font-display text-display">{next.title}</span></span>
          <span className="block overflow-hidden lg:col-span-6"><Image src={next.cover.src} alt="" width={next.cover.w} height={next.cover.h} sizes="(min-width: 64rem) 50vw, 100vw" className="h-auto w-full transition-transform duration-1000 ease-settle group-hover:scale-105" /></span>
        </TransitionLink>
      </nav>
      </div>
    </article>
  );
}
