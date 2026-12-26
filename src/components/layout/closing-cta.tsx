import { RevealText } from "@/components/motion/reveal";
import { FirstLine } from "@/components/contact/first-line";
import { Stop } from "@/components/world/stop";

/** Every page ends on the roof, where the star lands back in the mark. */
export function ClosingCta() {
  return (
    <Stop id="roof" side="r" data-slide="0.46" data-lift="0.5" htmlId="start" aria-labelledby="closing" className="night justify-end pt-[50svh] pb-16 lg:justify-center lg:py-20">
      <RevealText as="h2" id="closing" className="relative max-w-[7.4em] text-display uppercase">Let&rsquo;s create something distinctive.</RevealText>
      <RevealText className="relative mt-6 max-w-[24em] text-lead font-medium" delay={0.1}>Have an idea, a brand, or a vision? Let&rsquo;s bring it to life.</RevealText>
      <div className="relative mt-8 lg:mt-10"><FirstLine /></div>
    </Stop>
  );
}
