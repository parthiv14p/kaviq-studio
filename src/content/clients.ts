/**
 * Words from real clients. This list is empty until there are real ones, and the section stays off the site until then.
 * Only add a quote the client wrote and agreed to have published, with their name spelled the way they want it.
 */
export type Quote = { words: string; name: string; /** For example "Founder, Company". */ role: string; /** Slug of their project in projects.ts, if it is there. */ project?: string };
export const quotes: Quote[] = [
  // { words: "What they said, in their own words.", name: "Their name", role: "Founder, Their Company", project: "their-project" },
];
