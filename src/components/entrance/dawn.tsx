import { BrandSymbol } from "@/components/ui/symbol";

/**
 * The first thing anyone sees: the film's sunrise, drawn with plain styles so it is there before any script has arrived.
 * The mark fills with ink (--p, see globals.css) while the film loads behind it, then the two dissolve into each other.
 */
export function Dawn() {
  const scene = (
    <div className="absolute inset-x-0 bottom-0 mx-auto aspect-square w-[min(68vw,44svh)] translate-y-[16%]">
      <span className="sun absolute inset-0 rounded-full" />
      <BrandSymbol className="absolute inset-x-[15%] bottom-[17%] h-[66%] w-[70%] text-navy opacity-15" />
      <BrandSymbol className="ink absolute inset-x-[15%] bottom-[17%] h-[66%] w-[70%] text-navy" />
    </div>
  );
  return (
    <div className="dawn absolute inset-0 still:hidden">
      <div className="absolute inset-x-0 top-0 h-[58%] overflow-hidden">{scene}</div>
      <div className="sea absolute inset-x-0 top-[58%] bottom-0 overflow-hidden"><div className="mirror absolute inset-x-0 top-0 h-[80%] -scale-y-100">{scene}</div></div>
    </div>
  );
}
