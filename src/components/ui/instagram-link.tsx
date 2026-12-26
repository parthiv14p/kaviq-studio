import { ArrowUpRight } from "lucide-react";
import { site } from "@/content/site";

/** Renders nothing until NEXT_PUBLIC_INSTAGRAM_USERNAME is set (see the README). */
export function InstagramLink({ className }: { className?: string }) {
  if (!site.instagram) return null;
  return (
    <a href={site.instagram.profile} target="_blank" rel="noreferrer" className={className}>
      Instagram <ArrowUpRight aria-hidden strokeWidth={1.75} className="inline size-4" /><span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
