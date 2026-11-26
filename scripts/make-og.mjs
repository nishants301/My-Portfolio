/**
 * Renders the 1200x630 Open Graph card to public/og.png.
 *
 * Built from the site's own tokens, fonts and the baked hero still, so a shared
 * link looks like the page it points at. Re-run after changing the statement,
 * or after re-baking the portrait:
 *
 *   node scripts/make-og.mjs
 */
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const still = readFileSync("public/portrait/poster-hero.webp").toString("base64");

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500&family=Geist+Mono:wght@400&family=Instrument+Serif&display=swap" rel="stylesheet">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:1200px;height:630px;background:#050505;color:#f4f3ef;font-family:Geist,sans-serif;position:relative;overflow:hidden}
  img{position:absolute;right:-30px;top:-34px;height:820px;width:auto}
  .shade{position:absolute;inset:0;background:linear-gradient(to right,#050505 0%,rgba(5,5,5,.86) 38%,rgba(5,5,5,0) 66%),linear-gradient(to top,#050505 0%,rgba(5,5,5,0) 30%)}
  .wrap{position:relative;padding:68px 76px;height:100%;display:flex;flex-direction:column}
  .name{font-size:23px;font-weight:500;letter-spacing:.3em;text-transform:uppercase}
  .mono{font-family:'Geist Mono',monospace;font-size:14px;letter-spacing:.2em;text-transform:uppercase;color:#8b8a85}
  .lines{margin-top:14px;display:flex;gap:26px}
  h1{font-family:'Instrument Serif',serif;font-weight:400;font-size:98px;line-height:.95;letter-spacing:-.02em;margin-top:auto}
  .foot{margin-top:38px;padding-top:22px;border-top:1px solid rgba(244,243,239,.16);display:flex;gap:30px;width:620px}
</style></head><body>
  <img src="data:image/webp;base64,${still}" alt="">
  <div class="shade"></div>
  <div class="wrap">
    <div class="name">Nishant Shekhar</div>
    <div class="lines"><span class="mono">AI Systems Engineer</span><span class="mono">Building intelligent systems</span></div>
    <h1>I engineer<br>intelligence into<br>things that work.</h1>
    <div class="foot"><span class="mono">Delhi, India</span><span class="mono">AI / Automation / Systems</span></div>
  </div>
</body></html>`;

// The bundled Chromium download is blocked on some machines; the installed Edge works everywhere on Windows.
const browser = await chromium.launch({ channel: "msedge" }).catch(() => chromium.launch());
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/og.png" });
await browser.close();
console.log("wrote public/og.png");
