import Image from "next/image";
import type { ReactNode } from "react";
import { LabelMotion } from "./label-motion";

/**
 * A section of the page that is also a place to stand in the studio. `side` is where the subject sits: left, right or centre.
 * Without motion or WebGL the same view appears as a still picture.
 */
export function Stop({ id, side = "r", as: Tag = "section", still = true, className = "", children, ...rest }: { id: string; side?: "l" | "r" | "c"; as?: "section" | "header" | "div"; still?: boolean; className?: string; children?: ReactNode; "aria-labelledby"?: string; htmlId?: string; /** How far up the subject sits on tall screens. */ "data-lift"?: string; /** How far to the side it sits on wide ones. */ "data-slide"?: string; /** The home page opens here, behind the turning headline. */ "data-entrance"?: string }) {
  const { htmlId, ...attrs } = rest;
  return (
    <Tag id={htmlId} data-stop={id} data-side={side} {...attrs} className={`relative flex min-h-svh flex-col px-gutter ${className}`}>
      {still && (
        <div aria-hidden className="absolute inset-0 hidden overflow-hidden still:block">
          <Image src={`/media/rooms/${id}.webp`} alt="" fill sizes="100vw" className="object-cover max-lg:portrait:hidden" />
          <Image src={`/media/rooms/${id}-tall.webp`} alt="" fill sizes="100vw" className="hidden object-cover max-lg:portrait:block" />
        </div>
      )}
      {children}
    </Tag>
  );
}

/** A museum label: a plain card that stays readable over anything behind it. */
export function Label({ side = "r", className = "", children }: { side?: "l" | "r"; className?: string; children: ReactNode }) {
  return <LabelMotion side={side} className={`label relative mt-auto mb-[max(4.5rem,9svh)] w-full lg:my-auto lg:w-[min(31rem,36vw)] ${side === "l" ? "lg:ml-auto lg:mr-[6vw]" : "lg:mr-auto lg:ml-[2vw]"} ${className}`}>{children}</LabelMotion>;
}
