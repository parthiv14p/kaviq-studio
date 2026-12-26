"use client";

import { ArrowUpRight, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Magnetic } from "@/components/motion/magnetic";
import { TransitionLink } from "@/components/motion/transition";

type Tone = "cream" | "navy" | "outline" | "ink" | "rim";
const tones: Record<Tone, string> = {
  cream: "bg-cream text-navy border-cream [--sweep:var(--color-navy)] hover:text-cream",
  navy: "bg-navy text-cream border-navy [--sweep:var(--color-cream)] hover:text-navy",
  /** Straight on the entrance: navy by day, cream after dark. */
  ink: "bg-(--head) border-(--head) text-(--ground) [--sweep:var(--ground)] hover:text-(--head)",
  rim: "border-(--head) text-(--head) [--sweep:var(--head)] hover:text-(--ground)",
  outline: "border-navy bg-light text-navy [--sweep:var(--color-navy)] hover:text-cream",
};

const shell =
  "group/btn relative isolate inline-flex min-h-14 items-center justify-between gap-8 overflow-hidden border-2 pl-6 pr-5 text-base font-bold transition-colors duration-500 ease-ribbon before:absolute before:inset-[-2px] before:-z-10 before:origin-bottom before:scale-y-0 before:bg-(--sweep) before:transition-transform before:duration-500 before:ease-ribbon hover:before:scale-y-100";

function Label({ children, arrow }: { children: ReactNode; arrow: "out" | "in" }) {
  const Icon = arrow === "out" ? ArrowUpRight : ArrowRight;
  const away = arrow === "out" ? "group-hover/btn:translate-x-full group-hover/btn:-translate-y-full" : "group-hover/btn:translate-x-full";
  const from = arrow === "out" ? "-translate-x-full translate-y-full" : "-translate-x-full";
  return (
    <>
      <span>{children}</span>
      <span aria-hidden className="relative size-5 overflow-hidden">
        <Icon strokeWidth={1.75} className={`absolute inset-0 size-5 transition-transform duration-500 ease-ribbon ${away}`} />
        <Icon strokeWidth={1.75} className={`absolute inset-0 size-5 transition-transform duration-500 ease-ribbon ${from} group-hover/btn:translate-0`} />
      </span>
    </>
  );
}

type Props = { children: ReactNode; tone?: Tone; arrow?: "out" | "in"; className?: string };

export function ButtonLink({ href, children, tone = "navy", arrow = "out", className = "" }: Props & { href: string }) {
  const cls = `${shell} ${tones[tone]} ${className}`;
  const external = /^https?:/.test(href);
  return (
    <Magnetic>
      {external ? (
        <a href={href} target="_blank" rel="noreferrer" className={cls}><Label arrow={arrow}>{children}</Label></a>
      ) : (
        <TransitionLink href={href} className={cls}><Label arrow={arrow}>{children}</Label></TransitionLink>
      )}
    </Magnetic>
  );
}

export function Button({ children, tone = "navy", arrow = "out", className = "", ...rest }: Props & React.ComponentProps<"button">) {
  return (
    <Magnetic>
      <button className={`${shell} ${tones[tone]} ${className}`} {...rest}><Label arrow={arrow}>{children}</Label></button>
    </Magnetic>
  );
}
