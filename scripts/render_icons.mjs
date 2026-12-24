/**
 * Draws the favicons: a typeset "P" in Big Shoulders Stencil, paper on ink.
 * Usage, from the project folder: node scripts/render_icons.mjs < big-shoulders-stencil.woff2
 */
import { createRequire } from "node:module";
import { buffer } from "node:stream/consumers";

const { chromium } = createRequire(import.meta.url)("playwright");

const ICONS = [["app/icon1.png", 32], ["app/icon2.png", 512], ["app/apple-icon.png", 180]];
const font = (await buffer(process.stdin)).toString("base64");
const browser = await chromium.launch();
for (const [path, size] of ICONS) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>
    @font-face { font-family: Stamp; src: url(data:font/woff2;base64,${font}); font-weight: 900; }
    body { margin: 0; background: #1A1712; }
    svg { display: block; }
    text { font: 900 100px Stamp; fill: #F4EFE4; }
  </style><svg width="${size}" height="${size}" viewBox="0 0 100 100"><text id="p">P</text></svg>`);
  await page.evaluate(async () => {
    await document.fonts.load("900 100px Stamp", "P");
    const context = document.createElement("canvas").getContext("2d");
    context.font = "900 100px Stamp";
    const ink = context.measureText("P");
    const scale = 72 / ink.actualBoundingBoxAscent;
    const width = ink.actualBoundingBoxRight + ink.actualBoundingBoxLeft;
    document.getElementById("p").setAttribute("transform", `translate(${50 - (width / 2 - ink.actualBoundingBoxLeft) * scale} 86) scale(${scale})`);
  });
  await page.screenshot({ path });
  await page.close();
}
await browser.close();
