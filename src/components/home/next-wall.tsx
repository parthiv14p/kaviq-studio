"use client";

import { BrandField } from "@/components/home/brand-field";
import { ButtonLink } from "@/components/ui/button";
import { Label, Stop } from "@/components/world/stop";
import { useBrand } from "@/lib/brand";

/** The last wall of the gallery is kept free. It carries the visitor's own name as soon as they give it. */
export function NextWall({ side }: { side: "l" | "r" }) {
  const name = useBrand();
  return (
    <Stop id="work-next" side={side} as="div">
      <Label side={side}>
        <h3 className="text-title">{name ? `${name} goes here.` : "This wall is yours."}</h3>
        <p className="mt-4">{name ? "Your name is already up. Tell us what you want to make, and the picture follows." : "We keep one wall free for whoever comes next. Put your brand on it."}</p>
        {!name && <div className="mt-5"><BrandField id="wall-name" action="Hang it" /></div>}
        <div className="mt-6"><ButtonLink href="/contact">Start a project</ButtonLink></div>
      </Label>
    </Stop>
  );
}
