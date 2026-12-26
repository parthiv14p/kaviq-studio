const S = (id, s, w, h, extra = "") => ({ id, w, h, url: `scene.html?s=${s}${extra}` });
const B = (id, w, h, name = id, stage = 0, ext) => ({ id, w, h, stage, ext, url: `board.html?b=${encodeURIComponent(name)}` });
const F = (id, w, h, cfg) => ({ id, w, h, stage: 1, url: `scene.html?s=flat&cfg=${encodeURIComponent(JSON.stringify(cfg))}` });
const t = (n) => `.art-cache/tex-${n}.png`;
const CREAM = "#F0EBD9", NAVY = "#202C46";

const cards = [];
for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) cards.push({ src: t((x + y) % 2 ? "noc-card-a" : "noc-card-b"), edge: (x + y) % 2 ? CREAM : NAVY, h: 1.5, x: x * 2.9 + (y % 2 ? 1.45 : 0), y: y * 1.9, d: 0.05 });

export const jobs = [
  S("logo/dark", "logo", 2400, 1400, "&x=0.72&y=0.05&ry=-0.36"),
  S("logo/wide", "logo", 2400, 1400, "&x=0.78&y=-0.02&d=4&ry=-0.42"),
  S("logo/tall", "logo", 1200, 2200, "&x=0&y=0.62&d=6.6&ry=-0.36"),
  B("tex-label", 1000, 1000), B("tex-sleeve", 1400, 1400),
  B("tex-noc-card-a", 900, 540), B("tex-noc-card-b", 900, 540), B("tex-noc-menu", 1000, 1500), B("tex-noc-coaster", 700, 700),
  B("tex-pass-1", 700, 1050), B("tex-pass-2", 700, 1050), B("tex-pass-3", 700, 1050),
  B("tex-banner-1", 700, 2000), B("tex-banner-2", 700, 2000), B("tex-banner-3", 700, 2000),
  B("nocturne/mark", 2000, 1400),
  B("monsoon-sessions/poster-1", 1500, 2100), B("monsoon-sessions/poster-2", 1500, 2100), B("monsoon-sessions/poster-3", 1500, 2100),
  S("kora/cover", "vessels", 2200, 1500), S("kora/vessel", "vessel", 1600, 2000),
  S("halflight/cover", "halflight", 2200, 1240), B("halflight/storyboard", 2000, 1400), B("halflight/poster", 1500, 2100),
  S("aangan/cover", "stepwell", 2200, 1500), S("aangan/arches", "arches", 2000, 1250),
  S("common-thread/cover", "weave", 2200, 1500), B("common-thread/poster", 1500, 2100),
  { ...S("nocturne/cover", "record", 2200, 1500), stage: 1 },
  F("nocturne/stationery", 1600, 2000, { bg: "#2D3B57", cam: [0, -1.9, 14], look: [0, -0.55], items: [
    { src: t("noc-menu"), h: 4.3, x: -0.6, y: 0.95, r: 0.05 }, { src: t("noc-card-b"), edge: NAVY, h: 1.25, x: 1.35, y: -2.05, r: -0.1, z: 0.03, d: 0.05 },
    { src: t("noc-card-a"), h: 1.25, x: 0.6, y: -3.0, r: 0.12, z: 0.09, d: 0.05 }, { src: t("noc-coaster"), h: 1.4, x: -1.55, y: -2.55, r: 0.25, d: 0.08 }] }),
  F("nocturne/cards", 2000, 1400, { bg: "#D9D5C6", cam: [-2.5, -4, 8.5], items: cards }),
  F("monsoon-sessions/cover", 2200, 1500, { bg: "#26334f", gobo: true, k: 2.9, dome: 0.75, cam: [0.6, -0.5, 12.9], items: [1, 2, 3].map((i) => ({ src: `public/media/monsoon-sessions/poster-${i}.webp`, h: 4.4, x: (i - 2) * 3.5, y: 0, d: 0.03 })) }),
  B("kora/grid", 2000, 2000, "kora/grid", 1), B("kora/stories", 2000, 1400, "kora/stories", 1), B("kora/carousel", 2400, 1000, "kora/carousel", 1),
  B("aangan/desktop", 2000, 1400, "aangan/desktop", 1), B("aangan/mobile", 2000, 1400, "aangan/mobile", 1),
  F("common-thread/passes", 1600, 2000, { bg: "#DDD9CA", cam: [0, -1, 14.6], items: [
    { src: t("pass-1"), h: 3.2, x: -1.3, y: 1.75, r: 0.08 }, { src: t("pass-2"), edge: NAVY, h: 3.2, x: 1.35, y: 0.55, r: -0.06, z: 0.02 }, { src: t("pass-3"), h: 3.2, x: -1.0, y: -1.95, r: -0.04, z: 0.04 }] }),
  F("common-thread/banners", 2000, 1400, { bg: "#DDD9CA", k: 2.3, cam: [-3, -0.6, 12.5], items: [1, 2, 3].map((i) => ({ src: t(`banner-${i}`), h: 5.4, x: (i - 2) * 2.7, y: 0, z: 0.45, d: 0.02, edge: i === 2 ? NAVY : CREAM })) }),
  B("pahar/note", 1100, 800), B("pahar/label", 1000, 1400), B("pahar/card", 900, 540), B("pahar/site", 2000, 1300), B("pahar/site-mobile", 470, 1010),
  B("pahar/app", 2000, 1300), B("pahar/app-mobile", 470, 1010), B("pahar/reel", 900, 1600), B("pahar/post", 1000, 1400), B("pahar/cover", 2200, 1500, "pahar/cover", 1),
  B("og", 1200, 630, "og", 1, "png"),
];
