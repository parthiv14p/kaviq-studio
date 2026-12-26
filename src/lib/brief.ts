import type { ServiceId } from "@/content/services";

const KEY = "kaviq-brief";
export type Brief = { service: ServiceId | "not-sure"; message: string };

/** Hands the home page brief to the contact form. Stays in this browser tab. */
export const saveBrief = (b: Brief) => { try { sessionStorage.setItem(KEY, JSON.stringify(b)); } catch {} };
/** The name given at the foot of a page, so the letter can begin with it. */
export const saveName = (name: string) => { try { sessionStorage.setItem("kaviq-name", name.trim()); } catch {} };
export const readName = () => { try { return sessionStorage.getItem("kaviq-name") ?? ""; } catch { return ""; } };
export const clearBrief = () => { try { sessionStorage.removeItem(KEY); } catch {} };
export function readBrief(): Brief | null {
  try { return JSON.parse(sessionStorage.getItem(KEY) ?? "null"); } catch { return null; }
}
