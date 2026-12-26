"use client";

import { useEffect } from "react";
import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <>
      <PageIntro boxed stop="lost" title="Something slipped.">This page didn&rsquo;t load properly. Trying again usually fixes it.</PageIntro>
      <div data-solid className="on-cream relative px-gutter py-16"><Button type="button" onClick={reset} arrow="in">Try again</Button></div>
    </>
  );
}
