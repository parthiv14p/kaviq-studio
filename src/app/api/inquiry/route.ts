import { appendFile, mkdir } from "node:fs/promises";
import { NextResponse } from "next/server";
import { fields, serviceName, summarise, validate, type Inquiry } from "@/lib/inquiry";

// Simple per-instance throttle: five inquiries per address every ten minutes.
const hits = new Map<string, number[]>();
function throttled(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  if (hits.size > 5000) hits.clear();
  hits.set(ip, [...recent, now]);
  return recent.length >= 5;
}

const safe = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The letter as it lands in the studio's inbox. Replying to it writes to the visitor. */
function letterHtml(d: Inquiry) {
  const row = (label: string, value: string) => `<tr><td style="padding:10px 20px 10px 0;border-top:1px solid #cfcab9;font-weight:700;vertical-align:top;white-space:nowrap">${label}</td><td style="padding:10px 0;border-top:1px solid #cfcab9">${safe(value)}</td></tr>`;
  return `<div style="background:#172137;padding:28px 14px"><div style="max-width:600px;margin:0 auto;background:#f6f3e9;color:#172137;padding:32px 28px;font:16px/1.6 Arial,sans-serif"><p style="margin:0 0 18px;font-size:26px;line-height:1.2;font-weight:700">A new letter from ${safe(d.name)}</p><p style="margin:0 0 24px;white-space:pre-wrap">${safe(d.message)}</p><table style="width:100%;border-collapse:collapse;font-size:15px">${row("Brand", d.company)}${row("Service", serviceName(d.service))}${row("Budget", d.budget || "Not given")}${row("Email", d.email)}</table><p style="margin:24px 0 0;font-size:14px">Press Reply to write back to ${safe(d.name)}.</p></div></div>`;
}

async function deliver(d: Inquiry): Promise<"sent" | "unconfigured"> {
  const { INQUIRY_WEBHOOK_URL, RESEND_API_KEY, INQUIRY_TO_EMAIL, INQUIRY_FROM_EMAIL } = process.env;
  const post = async (url: string, body: unknown, headers: Record<string, string> = {}) => {
    const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`Delivery failed with status ${res.status}: ${(await res.text()).slice(0, 300)}`);
  };
  if (INQUIRY_WEBHOOK_URL) {
    await post(INQUIRY_WEBHOOK_URL, { ...d, service: serviceName(d.service), receivedAt: new Date().toISOString() });
    return "sent";
  }
  if (RESEND_API_KEY && INQUIRY_TO_EMAIL) {
    // Resend's own address needs no domain, but it only delivers to the inbox the Resend account belongs to.
    const from = INQUIRY_FROM_EMAIL || "KAVIQ website <onboarding@resend.dev>";
    const subject = `New project: ${d.company}, ${serviceName(d.service)}`.replace(/[\r\n]+/g, " ");
    await post("https://api.resend.com/emails", { from, to: INQUIRY_TO_EMAIL, reply_to: d.email, subject, text: summarise(d), html: letterHtml(d) }, { authorization: `Bearer ${RESEND_API_KEY}` });
    return "sent";
  }
  if (process.env.NODE_ENV !== "production") {
    await mkdir(".data", { recursive: true });
    await appendFile(".data/inquiries.jsonl", JSON.stringify({ ...d, receivedAt: new Date().toISOString() }) + "\n");
    return "sent";
  }
  return "unconfigured";
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 20_000) return NextResponse.json({ error: "too-large" }, { status: 413 });
    body = JSON.parse(raw);
    if (!body || typeof body !== "object") throw new Error();
  } catch {
    return NextResponse.json({ error: "bad-request" }, { status: 400 });
  }
  const data = Object.fromEntries(fields.map((f) => [f, typeof body[f] === "string" ? (body[f] as string).trim() : ""])) as Inquiry;
  // Hidden field that only bots complete. Answer normally so they move on.
  if (body.website) return NextResponse.json({ ok: true });
  const errors = validate(data);
  if (Object.keys(errors).length) return NextResponse.json({ errors }, { status: 422 });
  if (throttled(req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local")) return NextResponse.json({ error: "throttled" }, { status: 429 });
  try {
    if ((await deliver(data)) === "unconfigured") {
      console.error("Inquiry not delivered: set INQUIRY_WEBHOOK_URL or the RESEND_* variables.");
      return NextResponse.json({ error: "unavailable" }, { status: 503 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "delivery" }, { status: 502 });
  }
}
