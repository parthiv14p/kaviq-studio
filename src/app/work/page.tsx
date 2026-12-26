import type { Metadata } from "next";
import { ClosingCta } from "@/components/layout/closing-cta";
import { PageIntro } from "@/components/layout/page-intro";
import { WorkIndex } from "@/components/work/work-index";

export const metadata: Metadata = {
  title: "Selected works", description: "Brand identities, posters, social campaigns, motion and digital design by KAVIQ Studio.", alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <PageIntro boxed stop="hall" title="Selected works.">A collection of ideas transformed into visual experiences. Projects marked as concepts are self-initiated, for brands we imagined.</PageIntro>
      <WorkIndex />
      <ClosingCta />
    </>
  );
}
