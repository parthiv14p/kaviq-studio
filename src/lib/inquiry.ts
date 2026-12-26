import { budgets, services } from "@/content/services";

export const fields = ["name", "email", "company", "service", "message", "budget"] as const;
export type Field = (typeof fields)[number];
export type Inquiry = Record<Field, string>;
export type Errors = Partial<Record<Field, string>>;

export const limits: Record<Field, number> = { name: 100, email: 200, company: 120, service: 60, message: 4000, budget: 60 };

/** Runs in the browser for instant feedback and again on the server, where it counts. */
export function validate(d: Inquiry): Errors {
  const e: Errors = {};
  if (d.name.trim().length < 2) e.name = "Please tell us your name.";
  if (!d.email.trim()) e.email = "We need an email address to reply to.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) e.email = "That email doesn't look complete. Check for a typo.";
  if (!d.company.trim()) e.company = "Add your brand or company. A working name is fine.";
  if (d.service !== "not-sure" && !services.some((s) => s.id === d.service)) e.service = "Choose the closest service, or “Not sure yet”.";
  if (d.message.trim().length < 20) e.message = "Tell us a little more, a sentence or two is enough.";
  if (d.budget && !budgets.includes(d.budget)) e.budget = "Choose a range from the list, or leave it blank.";
  for (const f of fields) if (d[f].length > limits[f]) e[f] = `Please keep this under ${limits[f].toLocaleString("en")} characters.`;
  return e;
}

export const serviceName = (id: string) => services.find((s) => s.id === id)?.title ?? "Not sure yet";

export function summarise(d: Inquiry) {
  return [`Project inquiry from ${d.name}`, `Brand: ${d.company}`, `Service: ${serviceName(d.service)}`, `Budget: ${d.budget || "Not given"}`, `Email: ${d.email}`, "", d.message].join("\n");
}
