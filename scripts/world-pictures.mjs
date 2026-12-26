// Prepares small copies of the pictures shown inside the 3D studio, so they are ready for the first visitor.
// Runs before every build. If a copy is missing, the studio falls back to Next's image optimiser.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const sharp = await import("sharp").then((m) => m.default, () => null);
if (!sharp) { console.log("sharp is not available, so the studio will load its pictures through the image optimiser."); process.exit(0); }
const media = "public/media", code = readFileSync("src/lib/world/parts.ts", "utf8");
const named = [...code.matchAll(/["`]([a-z0-9-]+\/[a-z0-9-]+)["`]/g)].map((m) => m[1]);
// Numbered sets, such as `monsoon-sessions/poster-${n}`.
for (const [, dir, start] of code.matchAll(/`([a-z0-9-]+)\/([a-z0-9-]+)\$\{/g)) named.push(...readdirSync(`${media}/${dir}`).filter((f) => f.startsWith(start)).map((f) => `${dir}/${f.replace(".webp", "")}`));
const covers = readdirSync(media).map((d) => `${d}/cover`);
let made = 0;
for (const id of new Set([...named, ...covers])) {
  const from = `${media}/${id}.webp`, to = `${media}/world/${id}.webp`;
  if (!existsSync(from) || (existsSync(to) && statSync(to).mtimeMs > statSync(from).mtimeMs)) continue;
  mkdirSync(path.dirname(to), { recursive: true });
  await sharp(from).resize({ width: 1080, withoutEnlargement: true }).webp({ quality: 78 }).toFile(to); made++;
}
console.log(`Studio pictures ready (${made} new).`);
