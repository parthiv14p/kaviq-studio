// Renders every still in the site. `npm run art` for all, or `npm run art -- nocturne/cover og` for some.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";
import { jobs } from "./jobs.mjs";

const root = process.cwd();
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".json": "application/json", ".css": "text/css" };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": types[path.extname(p)] ?? "application/octet-stream" }); fs.createReadStream(p).pipe(res);
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const base = `http://127.0.0.1:${server.address().port}/scripts/art/`;
const chrome = process.env.CHROME_PATH ?? ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find(fs.existsSync);
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--enable-gpu", "--ignore-gpu-blocklist", "--force-color-profile=srgb", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows"] });
const only = process.argv.slice(2);
const run = async (job) => {
  const t = Date.now(), page = await browser.newPage();
  page.on("pageerror", (e) => console.error(job.id, e.message));
  page.on("console", (m) => m.type() === "error" && console.error(job.id, m.text()));
  await page.setViewport({ width: job.w, height: job.h });
  await page.goto(base + job.url, { waitUntil: "load" });
  await page.waitForFunction(() => /^(done|error)/.test(document.title), { timeout: 90000 });
  const out = job.id.startsWith("tex-") ? `.art-cache/${job.id}.png` : `public/media/${job.id}.${job.ext ?? "webp"}`;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const type = path.extname(out).slice(1).replace("jpg", "jpeg");
  await page.screenshot({ path: out, type, ...(type === "png" ? {} : { quality: 86 }) });
  await page.close();
  console.log(out, ((Date.now() - t) / 1000).toFixed(1) + "s");
};
for (const stage of [0, 1]) {
  const list = jobs.filter((j) => (j.stage ?? 0) === stage && (!only.length || only.some((o) => j.id.startsWith(o))));
  // Two pages at a time keeps the GPU busy without starving the machine.
  const next = async () => { for (let j; (j = list.shift()); ) await run(j).catch((e) => { console.error("FAILED", j.id, e.message); process.exitCode = 1; }); };
  await Promise.all([next(), next(), next()]);
}
await browser.close(); server.close();
