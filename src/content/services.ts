export type ServiceId = "brand-identity" | "graphic-design" | "social-media" | "motion-graphics" | "reels-video" | "digital-experiences" | "web-apps";

export type Service = {
  id: ServiceId;
  number: string;
  title: string;
  /** Used on the home page panels. */
  short: string;
  /** Used on the services page. */
  intro: string;
  items: string[];
  cta: string;
};

export const services: Service[] = [
  {
    id: "brand-identity", number: "01", title: "Brand Identity",
    short: "A mark, a voice and a system that holds together everywhere the brand turns up.",
    intro: "Creating distinctive brand identities that stay recognisable from a favicon to a shopfront.",
    items: ["Logo design", "Visual identity systems", "Typography direction", "Brand guidelines", "Brand applications"],
    cta: "Start an identity",
  },
  {
    id: "web-apps", number: "02", title: "Software Development",
    short: "Custom web apps built around how you work: bookings, orders, customer portals and dashboards.",
    intro: "When a ready-made tool almost fits, we design and build the one that does, with the same care as the brand around it.",
    items: ["Custom web apps", "Booking and ordering systems", "Customer portals", "Dashboards and admin panels", "Internal tools"],
    cta: "Plan your software",
  },
  {
    id: "digital-experiences", number: "03", title: "Web Development",
    short: "Websites designed and built from scratch, quick to load and good to explore on any screen.",
    intro: "Sites and launches with the same art direction as the brand, built to load fast and work for everyone.",
    items: ["Creative website design", "Website development", "Landing pages", "Digital campaigns", "Interactive visual experiences"],
    cta: "Build a website",
  },
  {
    id: "graphic-design", number: "04", title: "Graphic Design",
    short: "Posters, campaigns and printed matter composed to be seen from across the street.",
    intro: "Single images with one clear idea, made for walls, windows, counters and hands.",
    items: ["Posters", "Campaign creatives", "Promotional graphics", "Event branding", "Marketing materials"],
    cta: "Commission a design",
  },
  {
    id: "social-media", number: "05", title: "Social Media Creatives",
    short: "Posts, carousels and stories that belong to one brand, even with the name covered.",
    intro: "A feed with its own handwriting, plus templates your team can keep using after we hand over.",
    items: ["Instagram posts", "Carousel designs", "Social media campaigns", "Story designs", "Content templates"],
    cta: "Plan a campaign",
  },
  {
    id: "motion-graphics", number: "06", title: "Motion Graphics",
    short: "Marks that move, type that performs, and timing that carries the meaning.",
    intro: "Movement designed as part of the identity, so a brand is recognised by how it behaves.",
    items: ["Animated graphics", "Logo animations", "Motion posters", "Promotional animations"],
    cta: "Set something moving",
  },
  {
    id: "reels-video", number: "07", title: "Reels & Video Creatives",
    short: "Short films cut for the first second, and worth staying for after it.",
    intro: "Vertical-first editing with real structure: an opening, a turn and a reason to watch again.",
    items: ["Promotional reels", "Event videos", "Brand storytelling", "Short-form video editing", "Social media video content"],
    cta: "Brief a reel",
  },
];

export const budgets = ["Not sure yet", "Under ₹50,000 / $600", "₹50,000 – ₹1.5L / $600 – $1,800", "₹1.5L – ₹4L / $1,800 – $4,800", "Above ₹4L / $4,800"];
