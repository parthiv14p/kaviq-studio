"use client";

import { ArrowRight, Check, Link2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { MAX_NAME, setBrandName, tidyName, useBrand } from "@/lib/brand";
import { typing } from "@/lib/entrance";

/** Puts the visitor's own brand into the headline, letter by letter. */
export function NameLine() {
  const name = useBrand(), input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(""), [copied, setCopied] = useState<"" | "yes" | "no">("");
  const type = (s: string) => { const v = tidyName(s); setValue(v); typing.set(/[\p{L}\p{N}]/u.test(v) ? v : ""); };
  useEffect(() => () => typing.set(""), []);
  const submit = (e: FormEvent) => { e.preventDefault(); if (!tidyName(value).trim()) { input.current?.focus(); return; } input.current?.blur(); setBrandName(value); typing.set(""); };
  const link = () => `${location.origin}/?for=${encodeURIComponent(name)}`;
  const copy = async () => { try { await navigator.clipboard.writeText(link()); setCopied("yes"); } catch { setCopied("no"); } setTimeout(() => setCopied(""), 5000); };
  const change = () => { type(name); setBrandName(""); setTimeout(() => input.current?.select(), 30); };
  const small = "inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-1 underline-offset-6 hover:decoration-2";
  return (
    <div aria-live="polite">
      {name ? (
        <>
          <p className="font-semibold">Turned into <span className="font-display">{name}</span>. It’s all through the studio.</p>
          <div className="flex flex-wrap gap-x-5 text-sm">
            <button type="button" onClick={copy} className={small}>{copied === "yes" ? <Check aria-hidden className="size-4" /> : <Link2 aria-hidden className="size-4" />}{copied === "yes" ? "Link copied" : "Copy the link"}</button>
            <button type="button" onClick={change} className={small}>Change name</button>
          </div>
          {copied === "no" && <p className="mt-2 text-sm break-all select-text">Copying is blocked here. The link is {link()}</p>}
        </>
      ) : (
        <form onSubmit={submit}>
          <label htmlFor="brand-name" className="sr-only">Your brand name</label>
          <div className="flex items-center gap-3 border-b-2 border-(--head)">
            <input ref={input} id="brand-name" value={value} maxLength={MAX_NAME} autoComplete="off" enterKeyHint="go" onChange={(e) => type(e.target.value)} placeholder="Type your brand name" className="min-w-0 flex-1 rounded-none bg-transparent py-2 font-display text-[1.15rem] font-medium text-(--head) outline-none select-text placeholder:text-(--head) placeholder:opacity-75" />
            <button type="submit" aria-label="Make it mine" className="grid size-11 shrink-0 place-items-center transition-transform duration-500 ease-settle hover:translate-x-1"><ArrowRight aria-hidden strokeWidth={1.75} className="size-6" /></button>
          </div>
        </form>
      )}
    </div>
  );
}
