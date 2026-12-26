"use client";

import { useRouter } from "next/navigation";
import { useRef, type FormEvent } from "react";
import { ButtonLink } from "@/components/ui/button";
import { saveName } from "@/lib/brief";
import { limits } from "@/lib/inquiry";

/** The first line of the letter, at the foot of every page. The rest is waiting on the contact page. */
export function FirstLine() {
  const input = useRef<HTMLInputElement>(null), go = useRef<HTMLDivElement>(null), router = useRouter();
  const keep = () => saveName(input.current?.value ?? "");
  const enter = (e: FormEvent) => { e.preventDefault(); keep(); const a = go.current?.querySelector("a"); if (a) a.click(); else router.push("/contact"); };
  return (
    <form onSubmit={enter} data-solid className="on-paper relative w-full max-w-[33rem] rotate-[-1.2deg] px-5 pt-6 pb-7 text-navy transition-[rotate] duration-700 ease-settle focus-within:rotate-0 hover:rotate-0 sm:px-8 lg:pt-8">
      <p className="font-display text-title">Dear KAVIQ,</p>
      <div className="mt-3 flex items-baseline gap-3 font-display text-[1.15rem] font-medium lg:text-[1.35rem]">
        <label htmlFor="first-name" className="shrink-0 font-medium">my name is</label>
        <input ref={input} id="first-name" autoComplete="given-name" maxLength={limits.name} onChange={keep} placeholder="your name" className="min-w-0 flex-1 rounded-none border-0 border-b-2 border-navy/40 bg-transparent px-1.5 py-1 font-semibold text-navy transition-colors duration-300 placeholder:font-medium placeholder:text-navy/45 hover:border-navy focus:border-navy focus:bg-cream focus:outline-none" />
      </div>
      <div ref={go} className="mt-6" onClickCapture={keep}><ButtonLink href="/contact" className="uppercase">Start a project</ButtonLink></div>
    </form>
  );
}
