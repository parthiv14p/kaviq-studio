"use client";

import { Envelope, send, Stamp } from "@/components/contact/post";
import { party } from "@/lib/world/link";
import { ChevronDown } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { budgets, services } from "@/content/services";
import { site } from "@/content/site";
import { brandName } from "@/lib/brand";
import { readBrief, readName, clearBrief } from "@/lib/brief";
import { fields, limits, summarise, validate, type Errors, type Field, type Inquiry } from "@/lib/inquiry";

const line = "appearance-none rounded-none border-0 border-b-2 border-navy/40 bg-transparent font-display font-semibold text-navy transition-colors duration-300 placeholder:font-medium placeholder:text-navy/45 hover:border-navy focus:border-navy focus:bg-cream focus:outline-none aria-invalid:border-navy aria-invalid:border-dashed";
const blank = `${line} block w-full px-1.5 py-1 text-[1.2rem] sm:field-sizing-content sm:max-w-full sm:w-auto lg:text-[1.55rem]`;

/** A blank in the letter: the answer on the line, its name underneath, as on a printed form. */
function Blank({ name, label, hint, error, children, block }: { name: Field; label: string; hint?: string; error?: string; children: ReactNode; block?: boolean }) {
  return (
    <span className={`flex-col align-baseline ${block ? "mt-3 flex" : "flex sm:mx-1.5 sm:inline-flex sm:max-w-full"}`}>
      {children}
      <span className="mt-1 mb-4 flex min-h-6 flex-wrap items-baseline gap-x-3 px-1.5 sm:w-0 sm:min-w-full sm:flex-nowrap sm:whitespace-nowrap font-sans text-sm leading-normal font-semibold tracking-normal">
        <label htmlFor={name}>{label}{hint && <span className="ml-1.5 font-medium">({hint})</span>}</label>
        <span id={`${name}-error`} className="font-bold">{error && <><span aria-hidden className="mr-1.5 inline-grid size-4 place-items-center rounded-full bg-navy text-[0.7rem] leading-none text-cream">!</span>{error}</>}</span>
      </span>
    </span>
  );
}

type Status = "idle" | "sending" | "sent" | "error";
const failures: Record<number, string> = {
  429: "You've sent a few already. Please wait ten minutes before trying again.",
  503: "This form isn't taking messages at the moment.",
};

export function InquiryForm() {
  const params = useSearchParams();
  const preset = services.find((s) => s.id === params.get("service"))?.id ?? "";
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null), letter = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [problem, setProblem] = useState("");
  const [sent, setSent] = useState<Inquiry | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => { if (status !== "sent") return; done.current?.focus({ preventScroll: true }); scrollTo({ top: scrollY + done.current!.getBoundingClientRect().top, behavior: "instant" }); }, [status]);

  // A brief put together on the home page arrives already written.
  useEffect(() => {
    const brief = preset ? null : readBrief();
    if (!form.current) return;
    const company = form.current.querySelector<HTMLInputElement>("#company")!;
    if (!company.value) company.value = brandName();
    const name = form.current.querySelector<HTMLInputElement>("#name")!; if (!name.value) name.value = readName();
    if (!brief) return;
    form.current.querySelector<HTMLTextAreaElement>("#message")!.value = brief.message;
    form.current.querySelector<HTMLSelectElement>("#service")!.value = brief.service;
  }, [preset]);

  const read = () => {
    const fd = new FormData(form.current!);
    return Object.fromEntries(fields.map((f) => [f, String(fd.get(f) ?? "")])) as Inquiry;
  };
  const recheck = (f: Field) => setErrors((prev) => ({ ...prev, [f]: validate(read())[f] }));
  const fail = (found: Errors) => {
    setErrors(found);
    const first = fields.find((f) => found[f]);
    if (first) form.current!.querySelector<HTMLElement>(`#${first}`)?.focus();
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    const data = read();
    const found = validate(data);
    if (Object.keys(found).length) { setStatus("idle"); fail(found); return; }
    setStatus("sending"); setProblem("");
    try {
      const website = new FormData(form.current!).get("website");
      const res = await fetch("/api/inquiry", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...data, website }) });
      if (res.status === 422) { setStatus("idle"); fail((await res.json()).errors ?? {}); return; }
      if (!res.ok) { setProblem(failures[res.status] ?? "Something went wrong on our side and your message wasn't sent."); setStatus("error"); return; }
      clearBrief(); await send(letter.current!); setSent(data); setStatus("sent"); party();
    } catch {
      setProblem("We couldn't reach the server. Check your connection and try again."); setStatus("error");
    }
  };

  const bind = (f: Field) => ({
    id: f, name: f, maxLength: limits[f], "aria-invalid": Boolean(errors[f]), "aria-describedby": `${f}-error`,
    onBlur: (e: { target: { value: string } }) => { if (e.target.value || errors[f]) recheck(f); },
    onChange: () => { if (errors[f]) recheck(f); },
  });
  const select = (f: Field) => { const { maxLength, ...rest } = bind(f); void maxLength; return rest; };

  if (status === "sent" && sent) {
    return (
      <div ref={done} tabIndex={-1} role="status" className="night scroll-mt-0 pt-[56svh] outline-none lg:pt-[30svh]">
        <h2 className="text-display">Thank you, <span className="block break-words">{sent.name.trim().split(" ")[0]}.</span></h2>
        <p className="mt-6 max-w-[24em] text-lead">Your letter is with us. We&rsquo;ll write back to <span className="break-words">{sent.email}</span>.</p>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          {site.instagram && (
            <Button type="button" tone="cream" onClick={async () => { window.open(site.instagram!.dm, "_blank", "noopener"); await navigator.clipboard?.writeText(summarise(sent)).then(() => setCopied(true), () => {}); }}>Continue on Instagram</Button>
          )}
          <button type="button" className="link min-h-11 font-semibold" onClick={() => { setSent(null); setStatus("idle"); setErrors({}); }}>Write another letter</button>
        </div>
        {copied && <p className="mt-4 text-sm">Your summary is copied. Paste it into the message.</p>}
      </div>
    );
  }

  return (
    <div ref={letter} data-solid className="on-paper relative text-navy">
      <form ref={form} onSubmit={submit} noValidate aria-labelledby="letter" className="relative px-5 py-8 sm:px-9 sm:py-10 lg:px-14 lg:py-14">
        <div className="flex items-start justify-between gap-6">
          <h2 id="letter" className="pt-2 text-[clamp(2.1rem,4vw,3.9rem)] leading-none"><span className="sr-only">Project inquiry. </span>Dear KAVIQ,</h2>
          <Stamp />
        </div>
        <div className="mt-8 font-display text-[1.2rem] leading-snug font-medium lg:mt-10 lg:text-[1.55rem]">
          <div>My name is <Blank name="name" label="Name" error={errors.name}><input {...bind("name")} autoComplete="name" required placeholder="your name" className={`${blank} sm:min-w-[9em]`} /></Blank></div>
          <div>and I&rsquo;m writing from <Blank name="company" label="Brand / Company" error={errors.company}><input {...bind("company")} autoComplete="organization" required placeholder="your brand" className={`${blank} sm:min-w-[9em]`} /></Blank></div>
          <div>We need <Blank name="service" label="Service required" error={errors.service}>
            <span className="relative sm:self-start">
              <select key={preset} {...select("service")} defaultValue={preset} required className={`${blank} pr-9! [&>option]:bg-light`}>
                <option value="" disabled>choose a service</option>
                {services.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
                <option value="not-sure">Not sure yet</option>
              </select>
              <ChevronDown aria-hidden strokeWidth={1.75} className="pointer-events-none absolute top-1/2 right-1.5 size-5 -translate-y-1/2" />
            </span>
          </Blank></div>
          <div>Here is the idea.
            <Blank block name="message" label="Project description" error={errors.message}><textarea {...bind("message")} rows={4} required placeholder="What are you making, who is it for, and when do you need it?" className={`${line} w-full resize-y px-1.5 py-1 text-[1.1rem] leading-[1.7] font-medium lg:text-[1.3rem]`} /></Blank>
          </div>
          <div>Our budget is <Blank name="budget" label="Budget range" hint="optional" error={errors.budget}>
            <span className="relative sm:self-start">
              <select {...select("budget")} defaultValue="" className={`${blank} pr-9! [&>option]:bg-light`}>
                <option value="">Prefer not to say</option>
                {budgets.map((b) => <option key={b}>{b}</option>)}
              </select>
              <ChevronDown aria-hidden strokeWidth={1.75} className="pointer-events-none absolute top-1/2 right-1.5 size-5 -translate-y-1/2" />
            </span>
          </Blank></div>
          <div>Please write back to <Blank name="email" label="Email" error={errors.email}><input {...bind("email")} type="email" inputMode="email" autoComplete="email" required placeholder="you@yourbrand.com" className={`${blank} sm:min-w-[13em]`} /></Blank></div>
        </div>
        <div aria-hidden className="absolute -left-[9999px]"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <div className="mt-4 flex flex-col items-start gap-5">
          <Button type="submit" disabled={status === "sending"} className="uppercase">{status === "sending" ? "Sending" : "Let’s create"}</Button>
          <div role="alert">
            {status === "error" && (
              <p className="max-w-[34em] border-l-4 border-navy pl-4 font-semibold">
                {problem} Your letter is still here.
                {site.instagram && <> You can also <a className="link" href={site.instagram.dm} target="_blank" rel="noreferrer">message us on Instagram</a>.</>}
              </p>
            )}
          </div>
        </div>
      </form>
      <Envelope />
    </div>
  );
}
