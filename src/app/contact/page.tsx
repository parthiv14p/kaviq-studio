import type { Metadata } from "next";
import { Suspense } from "react";
import { InquiryForm } from "@/components/contact/inquiry-form";
import { PageIntro } from "@/components/layout/page-intro";
import { ButtonLink } from "@/components/ui/button";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact", description: "Tell KAVIQ Studio about your project. Message us on Instagram or send an inquiry.", alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="still:bg-navy">
      <PageIntro night bare stop="desk" title="Have something in mind?" after={<>
        {site.instagram && <ButtonLink href={site.instagram.dm} tone="cream">Message us on Instagram</ButtonLink>}
        <a href="#write" className="link py-2 font-semibold">{site.instagram ? "Or write us a letter" : "Write us a letter"}</a>
      </>}>Let&rsquo;s turn your next idea into something extraordinary.</PageIntro>
      {/* The letter lies in the same moonlit room, so the studio stays in view beside it. */}
      <section id="write" className="night relative scroll-mt-6 px-gutter pt-10 pb-32 lg:pb-48">
        <div className="min-h-[70svh] lg:w-[min(56rem,64vw)]">
          <Suspense fallback={<p role="status" className="min-h-96">Loading the letter</p>}><InquiryForm /></Suspense>
        </div>
      </section>
    </div>
  );
}
