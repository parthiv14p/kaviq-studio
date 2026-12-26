/*
 * Photographs the opening of the home page as the picture that link previews show.
 * Run the site first, then: node scripts/art/share.mjs [http://localhost:3000]
 */
import puppeteer from "puppeteer-core";
import sharp from "sharp";

const base = process.argv[2] ?? "http://localhost:3000";
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage(); await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1.5 });
await page.evaluateOnNewDocument(() => sessionStorage.setItem("kaviq-hour", "12"));
await page.goto(base, { waitUntil: "load" }); await page.waitForFunction(() => document.querySelector(".entrance").dataset.stage === "hero", { timeout: 30000 });
await page.addStyleTag({ content: "header nav,header button,header a[href='/contact'],header [title],[data-words] [data-solid],[data-words] p[aria-hidden]{visibility:hidden!important}[data-words] h1{font-size:76px!important}" });
await new Promise((r) => setTimeout(r, 2500));
await sharp(await page.screenshot()).resize(1200, 630).png({ palette: true, quality: 92 }).toFile("src/app/opengraph-image.png");
await browser.close();
