const username = (process.env.NEXT_PUBLIC_INSTAGRAM_USERNAME ?? "").trim().replace(/^@/, "");

export const site = {
  name: "KAVIQ Studio",
  tagline: "Ideas into Identity. Creativity into Impact.",
  description:
    "An independent creative studio crafting distinctive identities, websites, and custom web apps for brands with ambition.",
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    // Until a domain is set, use the address the host gives the site: Vercel, then Netlify.
    (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    (process.env.NETLIFY && process.env.URL) ||
    "http://localhost:3000"
  ).replace(/\/$/, ""),
  /** What visitors get for finding all five hidden stars. Read as "Your reward is a …". */
  starReward: "free 15-minute brand review",
  /** Null until NEXT_PUBLIC_INSTAGRAM_USERNAME is set. Nothing is ever guessed. */
  instagram: username
    ? { username, profile: `https://www.instagram.com/${username}/`, dm: `https://ig.me/m/${username}` }
    : null,
};

export const nav = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
];
