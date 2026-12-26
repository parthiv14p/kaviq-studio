import { RevealText } from "@/components/motion/reveal";
import { TransitionLink } from "@/components/motion/transition";
import { quotes } from "@/content/clients";
import { getProject } from "@/content/projects";

/** What clients said. Nothing is shown until src/content/clients.ts holds a real quote. */
export function ClientWords() {
  if (!quotes.length) return null;
  return (
    <section data-solid aria-labelledby="client-words" className="on-navy relative px-gutter py-section">
      <RevealText as="h2" id="client-words" className="mb-14 max-w-[9em] text-display uppercase lg:mb-20">In their words.</RevealText>
      <ul>
        {quotes.map((q, i) => {
          const project = q.project ? getProject(q.project) : undefined;
          return (
            <li key={i} className={`max-w-[60rem] border-t border-cream/30 py-10 lg:py-14 ${i % 2 ? "lg:ml-auto" : ""}`}>
              <figure>
                <blockquote><RevealText className="font-display text-title leading-[1.2]!">{`“${q.words}”`}</RevealText></blockquote>
                <figcaption className="mt-6 text-lead"><span className="font-semibold">{q.name}</span>, {q.role}{project && <><br /><TransitionLink href={`/work/${project.slug}`} className="link text-base font-semibold">See the project<span className="sr-only">: {project.title}</span></TransitionLink></>}</figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
