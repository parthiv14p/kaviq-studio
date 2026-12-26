"use client";

import { ArrowRight, Check, Link2 } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { MAX_NAME, setBrandName, tidyName, useBrand } from "@/lib/brand";

/** Asks for the visitor's brand name, then builds it in the courtyard. */
export function BrandField({ id = "brand-name", action = "Make it mine" }: { id?: string; action?: string }) {
  const name = useBrand();
  const [value, setValue] = useState("");
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const input = useRef<HTMLInputElement>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!tidyName(value).trim()) { input.current?.focus(); return; }
    input.current?.blur();
    setBrandName(value);
  };
  const link = () => `${location.origin}/?for=${encodeURIComponent(name)}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(link()); setCopied("yes"); } catch { setCopied("no"); }
    setTimeout(() => setCopied(""), 5000);
  };
  const change = () => { setValue(name); setBrandName(""); setTimeout(() => input.current?.select(), 30); };

  return (
    <div className="w-full text-navy" aria-live="polite">
      {name ? (
        <div className="flex min-h-14 flex-wrap items-center bg-light px-4 gap-x-6 gap-y-1 text-base font-medium">
          <p className="text-lg font-semibold">This site is now {name}.</p>
          <button type="button" onClick={copy} className="inline-flex items-center gap-2 py-2 underline underline-offset-4 hover:no-underline">
            {copied === "yes" ? <Check aria-hidden className="size-4" /> : <Link2 aria-hidden className="size-4" />}{copied === "yes" ? "Link copied" : "Copy the link"}
          </button>
          <button type="button" onClick={change} className="py-2 underline underline-offset-4 hover:no-underline">Change name</button>
          {copied === "no" && <p className="w-full text-sm break-all select-text">Copying is blocked here. The link is {link()}</p>}
        </div>
      ) : (
        <form onSubmit={submit} className="flex min-h-14 items-center border-2 border-navy bg-light pr-4 pl-4 ">
          <label htmlFor={id} className="sr-only">Your brand name</label>
          <input
            ref={input} id={id} value={value} maxLength={MAX_NAME} autoComplete="off" enterKeyHint="go" onChange={(e) => setValue(tidyName(e.target.value))} placeholder="Your brand name"
            className="min-w-0 flex-1 rounded-none bg-transparent py-3 text-lg font-semibold text-navy outline-none select-text placeholder:text-navy/65"
          />
          <button type="submit" className="group flex min-h-12 shrink-0 items-center gap-2 pl-4 text-base font-medium">{action}<ArrowRight aria-hidden strokeWidth={1.75} className="size-5 transition-transform duration-500 ease-settle group-hover:translate-x-1" /></button>
        </form>
      )}
    </div>
  );
}
