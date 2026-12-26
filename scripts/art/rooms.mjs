/*
 * Photographs every stop in the studio for visitors without motion or WebGL.
 * Run the site first, then: node scripts/art/rooms.mjs [http://localhost:3000] [wide|tall] [home|rest]
 * Pictures that already exist are kept, so empty public/media/rooms first when the studio or the projects change.
 */
import { existsSync, mkdirSync } from "node:fs";
import puppeteer from "puppeteer-core";
import sharp from "sharp";

const base = process.argv[2] ?? "http://localhost:3000", only = process.argv[3], part = process.argv[4];
const chrome = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync("public/media/rooms", { recursive: true });
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
for (const [kind, width, height, scale] of [["wide", 1440, 900, 1.25], ["tall", 390, 844, 2]]) {
  if (only && only !== kind) continue;
  const page = await browser.newPage(); await page.setViewport({ width, height, deviceScaleFactor: scale });
  // Always photographed at noon, with the hidden stars taken: the page puts its own buttons over the pictures.
  await page.evaluateOnNewDocument(() => { sessionStorage.setItem("kaviq-hour", "12"); localStorage.setItem("kaviq-stars", JSON.stringify(["court", "gallery", "workshop", "tower", "stairs"])); });
  for (const path of part === "home" ? ["/"] : part === "rest" ? ["/work", "/services", "/about", "/contact", "/lost"] : ["/", "/work", "/services", "/about", "/contact", "/lost"]) {
    await page.goto(base + path, { waitUntil: "load" });
    await page.waitForFunction(() => getComputedStyle(document.querySelector(".entrance")).visibility === "hidden" || document.querySelector(".entrance").dataset.stage === "hero", { timeout: 25000 }); await wait(2600);
    await page.addStyleTag({ content: "[data-page],body>div:not([data-page],.entrance),.entrance p,header,nav{visibility:hidden!important}[data-page] *{visibility:hidden!important}" });
    const ids = await page.$$eval("[data-stop]", (a) => a.map((s) => s.dataset.stop));
    for (let i = 0; i < ids.length; i++) {
      if (path !== "/" && i > 0) break;
      const file = `public/media/rooms/${ids[i]}${kind === "tall" ? "-tall" : ""}.webp`;
      if (existsSync(file)) continue;
      // The opening is photographed as it stands, before the journey.
      if (ids[i] !== "court") await page.evaluate((n) => { const r = document.querySelectorAll("[data-stop]")[n].getBoundingClientRect(); window.scrollTo(0, scrollY + (r.height > innerHeight * 2 ? r.bottom - innerHeight : r.top + r.height / 2 - innerHeight / 2)); }, i); await wait(1500);
      let shot; for (let n = 0; !shot; n++) { try { shot = await page.screenshot(); } catch (e) { if (n > 3) throw e; await wait(800); } }
      await sharp(shot).webp({ quality: 80 }).toFile(file);
    }
  }
  await page.close();
}
await browser.close();
