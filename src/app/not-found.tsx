import { PageIntro } from "@/components/layout/page-intro";
import { ButtonLink } from "@/components/ui/button";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <PageIntro boxed stop="lost" title="This room doesn’t exist.">The address may have changed, or it never existed. The work is still where it should be.</PageIntro>
      <div className="flex flex-wrap gap-3 on-cream relative px-gutter py-16"><ButtonLink href="/work" arrow="in">See the work</ButtonLink><ButtonLink href="/" tone="outline" arrow="in">Go home</ButtonLink></div>
    </>
  );
}
