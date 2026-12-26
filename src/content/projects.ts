import type { ServiceId } from "./services";

export const categories = ["Brand Identity", "Posters", "Social Media", "Motion & Reels", "Websites & Apps"] as const;
export type Category = (typeof categories)[number];

export type Shot = {
  src: string; w: number; h: number; alt: string;
  /** Layout slot in the project gallery. */
  span: "full" | "wide" | "narrow" | "half";
};

export type Project = {
  slug: string;
  title: string;
  category: Category;
  year: string;
  /** "concept" is self-initiated work for an imagined brand. Use "client" only for real commissions. */
  status: "concept" | "client";
  short: string;
  overview: string;
  challenge: string;
  direction: string;
  deliverables: string[];
  service: ServiceId;
  cover: Shot;
  gallery: Shot[];
  /** Renders the live motion piece in the gallery. */
  motion?: boolean;
};

const shot = (path: string, w: number, h: number, span: Shot["span"], alt: string): Shot => ({ src: `/media/${path}.webp`, w, h, span, alt });

const all: Project[] = [
  {
    slug: "pahar", title: "Pahar", category: "Websites & Apps", year: "2026", status: "concept", service: "web-apps",
    short: "An identity, a website and a custom web app for an imagined coffee roastery.",
    overview: "Pahar is a roastery we made up to show how a project grows. It begins with one line in a notebook and ends with a brand, a website that takes orders and an app that runs the morning behind it.",
    challenge: "Small makers often end up with a logo from one place, a site from another and a spreadsheet holding it all together. We wanted to design the whole thing as one piece.",
    direction: "A pahar is one of the old watches of the day. The bean in the mark is cut like the line between night and morning, and the same cut runs through the label, the pages and the app.",
    deliverables: ["Logo and label", "Website concept", "Custom web app concept", "Mobile interfaces", "Launch reel and posts"],
    cover: shot("pahar/cover", 2200, 1500, "full", "The Pahar website and web app shown side by side on navy"),
    gallery: [
      shot("pahar/site", 2000, 1300, "full", "Pahar home page with a large engraved coffee bean and the line Roasted before sunrise"),
      shot("pahar/app", 2000, 1300, "full", "Pahar web app showing the morning's orders, a roast plan and green coffee in stock"),
      shot("pahar/label", 1000, 1400, "half", "Navy Pahar coffee label with the bean mark cropped large"),
      shot("pahar/post", 1000, 1400, "half", "Cream Pahar launch post reading Up before you"),
    ],
  },
  {
    slug: "nocturne", title: "Nocturne", category: "Brand Identity", year: "2026", status: "concept", service: "brand-identity",
    short: "An identity for an imagined listening bar, drawn from the groove of a record.",
    overview: "Nocturne is a listening bar that exists only on paper: one room, one turntable, no requests. We gave it a complete identity, from the mark on the door to the coaster under the glass.",
    challenge: "Music venues tend to shout. This one asks for quiet, so the identity had to hold attention at a low volume and still be recognised across a dark street.",
    direction: "Nine grooves share a single point of contact. Read one way they are a record, read another they are a waning moon. The mark is scaled until it leaves the frame, and the name stays small beside it.",
    deliverables: ["Logo and symbol", "Record sleeve and label", "Menu", "Business cards", "Coasters"],
    cover: shot("nocturne/cover", 2200, 1500, "full", "A black record beside a cream sleeve printed with the Nocturne symbol of nested rings"),
    gallery: [
      shot("nocturne/mark", 2000, 1400, "full", "The Nocturne symbol cropped large on navy, with the wordmark set small"),
      shot("nocturne/stationery", 1600, 2000, "narrow", "Nocturne menu, business cards and coaster laid on a navy surface"),
      shot("nocturne/cards", 2000, 1400, "wide", "Rows of cream and navy Nocturne business cards"),
    ],
  },
  {
    slug: "monsoon-sessions", title: "Monsoon Sessions", category: "Posters", year: "2026", status: "concept", service: "graphic-design",
    short: "Three posters for an imagined music festival that only happens if it rains.",
    overview: "A poster series for a fictional festival held on four wet nights in July. Each poster is built from nothing but lines, because that is what heavy rain looks like when you stand still in it.",
    challenge: "Draw weather without drawing clouds, umbrellas or puddles, and keep three posters related while each works alone on a wall.",
    direction: "A fixed grid of lines carries every picture. Changing only their weight produces a falling drop, a spreading ripple and a word washing off the page. The lettering is as heavy as the season.",
    deliverables: ["Three-poster series", "Line-engraving system", "Festival lettering"],
    cover: shot("monsoon-sessions/cover", 2200, 1500, "full", "Three Monsoon Sessions posters on a navy wall in slatted light"),
    gallery: [
      shot("monsoon-sessions/poster-1", 1500, 2100, "half", "Poster one: a raindrop formed from vertical lines of changing weight"),
      shot("monsoon-sessions/poster-2", 1500, 2100, "half", "Poster two: ripples spreading through horizontal lines on navy"),
      shot("monsoon-sessions/poster-3", 1500, 2100, "half", "Poster three: the word Baarish repeated and washed away by lines of rain"),
    ],
  },
  {
    slug: "kora", title: "Kora", category: "Social Media", year: "2026", status: "concept", service: "social-media",
    short: "A launch campaign for an imagined ceramics house that leaves things unfinished.",
    overview: "Kora is a Hindi word for something blank and not yet used. We imagined a ceramics maker with that name and designed the month of posts, carousels and stories that would introduce it.",
    challenge: "Craft brands on Instagram often share the same beige photograph. Kora needed a feed that could be picked out while scrolling at speed.",
    direction: "Every vessel becomes a flat silhouette, and the silhouettes line up on a shelf that runs from one frame into the next. Photographic still lifes interrupt the pattern. The copy is as plain as the clay.",
    deliverables: ["Nine-post launch grid", "Five-frame carousel", "Story set", "Still-life art direction", "Reusable templates"],
    cover: shot("kora/cover", 2200, 1500, "full", "Four ceramic vessels, pale and dark, in raking light"),
    gallery: [
      shot("kora/grid", 2000, 2000, "wide", "Nine Instagram posts for Kora arranged as a grid"),
      shot("kora/vessel", 1600, 2000, "narrow", "A single pale round vessel against a dark ground"),
      shot("kora/carousel", 2400, 1000, "full", "Five carousel frames joined by one continuous shelf of vessels"),
      shot("kora/stories", 2000, 1400, "full", "Three Instagram stories for Kora"),
    ],
  },
  {
    slug: "halflight", title: "Halflight", category: "Motion & Reels", year: "2026", status: "concept", service: "motion-graphics", motion: true,
    short: "A title sequence for an imagined film festival, performed by one moving beam.",
    overview: "Halflight is a made-up festival of films set at dusk. Its opening titles are a single gesture: a slit of light crosses a dark room and the name appears only where it falls.",
    challenge: "Make a title sequence that works as a six-second reel, a projected opener and a still poster, using one idea and no footage.",
    direction: "The name is always there, just unlit. Light does the editing. The beam widens, slows across the middle letters and narrows to nothing, and the poster freezes the moment before the sun is gone.",
    deliverables: ["Title sequence", "Looping vertical reel", "Storyboard", "Festival poster"],
    cover: shot("halflight/cover", 2200, 1240, "full", "A pale sphere crossed by bands of light in a dark room"),
    gallery: [
      shot("halflight/storyboard", 2000, 1400, "full", "Nine storyboard frames of a light beam revealing the word Halflight"),
      shot("halflight/poster", 1500, 2100, "half", "Halflight poster: a setting sun cut into widening bands"),
    ],
  },
  {
    slug: "aangan", title: "Aangan", category: "Websites & Apps", year: "2026", status: "concept", service: "digital-experiences",
    short: "A website for an imagined courtyard hotel that follows the light through the day.",
    overview: "Aangan means courtyard. The concept is a small hotel built around one, and a website whose brightness follows the hour at the house rather than the hour on your phone.",
    challenge: "Hotel sites sell rooms with sliders and badges. We wanted one that sells the feeling of sitting in the shade, and still lets a guest book in under a minute.",
    direction: "Architecture sets the layout. Steps, arches and long shadows frame the content, type is set large and calm, and the only live element is the light, shown as a simple arc across the sky.",
    deliverables: ["Website concept", "Mobile interface", "Architectural image series", "Light-of-day feature"],
    cover: shot("aangan/cover", 2200, 1500, "full", "Geometric stone steps of a stepwell in strong sunlight"),
    gallery: [
      shot("aangan/desktop", 2000, 1400, "full", "Aangan home page on desktop, with arches and the line A house around the sky"),
      shot("aangan/arches", 2000, 1250, "full", "A courtyard arcade with arched shadows falling across the floor"),
      shot("aangan/mobile", 2000, 1400, "full", "Three Aangan mobile screens: welcome, light at the house, and rooms"),
    ],
  },
  {
    slug: "common-thread", title: "Common Thread", category: "Brand Identity", year: "2026", status: "concept", service: "graphic-design",
    short: "Event branding for an imagined textile fair, woven from a single over-and-under rule.",
    overview: "Common Thread is a fictional three-day fair for weavers, dyers and the people who buy from them. Its identity behaves like cloth: one simple structure, endlessly extended.",
    challenge: "An event identity has to survive lanyards, banners and last-minute signage made by many hands. It needed a rule anyone could follow.",
    direction: "Over, under, repeat. Solid blocks and split threads alternate to make a plain weave. Dropping threads makes room for type, and changing the scale separates makers, speakers and guests.",
    deliverables: ["Event identity", "Pattern system", "Passes", "Banners", "Poster"],
    cover: shot("common-thread/cover", 2200, 1500, "full", "Broad cream and navy ribbons woven over and under each other"),
    gallery: [
      shot("common-thread/banners", 2000, 1400, "full", "Three tall Common Thread banners reading Common and Thread around a woven pattern"),
      shot("common-thread/passes", 1600, 2000, "half", "Maker, Speaker and Guest passes with woven patterns at different scales"),
      shot("common-thread/poster", 1500, 2100, "half", "Common Thread poster with a weave coming undone above the title"),
    ],
  },
];

/** Client work comes first, then concepts, each in the order written above. */
export const projects = [...all.filter((p) => p.status === "client"), ...all.filter((p) => p.status === "concept")];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
export const statusLabel = (p: Project) => (p.status === "concept" ? "Concept project" : "Client project");
