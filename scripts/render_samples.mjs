// Draws the four demo labels as SVG and exports them to PNG. Run: node scripts/render_samples.mjs
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const PAPER = "#F4EFE4";
const PAPER_2 = "#EAE2D0";
const INK = "#1A1712";
const BANNER = "SAMPLE LABEL MADE FOR THIS DEMO. NOT A REAL PRODUCT.";

const WEED = `<path d="M0 220V20M0 150C-60 140-95 105-100 50C-45 55-10 90 0 150M0 110C55 100 90 65 95 10C40 15 8 55 0 110M0 220C-40 205-75 210-110 235M0 220C40 205 75 210 110 235"/>`;
const MAIZE = `<path d="M0 235V120M-38 120C-48 40-25-10 0-30C25-10 48 40 38 120ZM-14 116V8M14 116V8M-40 86H40M-41 54H41M-34 22H34M0 200C-60 190-100 140-105 60C-50 80-15 130 0 200M0 200C60 190 100 140 105 60C50 80 15 130 0 200"/>`;
const GRASS = `<path d="M-90 235C-80 150-95 90-130 40M-45 235C-40 130-50 70-70 0M0 235V-25M45 235C40 130 50 70 70 0M90 235C80 150 95 90 130 40M-140 235H140"/>`;
const LEAF = `<path d="M0 235V150M0 150C-95 130-115 40 0-30C115 40 95 130 0 150ZM0 150V0M0 115L-52 75M0 115L52 75M0 70L-42 34M0 70L42 34"/>`;

const LABELS = [
  { id: "sample-paraquat", name: ["DEMO", "WEEDCLEAR"], code: "200 SL", kind: "HERBICIDE", active: "Paraquat dichloride", amount: "276 g/L", extra: "(paraquat 200 g/L)", nafdac: "DEMO-0001", batch: "WC-0325", made: "03/2025", expires: "03/2027", art: WEED, tone: "#86130C" },
  { id: "sample-atrazine", name: ["DEMO", "CORNGUARD"], code: "500 SC", kind: "HERBICIDE", active: "Atrazine", amount: "500 g/L", nafdac: "DEMO-0002", batch: "CG-0624", made: "06/2024", expires: "06/2026", art: MAIZE, tone: "#663800" },
  { id: "sample-glyphosate", name: ["DEMO", "CLEARLINE"], code: "360 SL", kind: "HERBICIDE", active: "Glyphosate", amount: "360 g/L", nafdac: "DEMO-0003", batch: "CL-0925", made: "09/2025", expires: "09/2027", art: GRASS, tone: "#1D47AD" },
  { id: "sample-clear", name: ["DEMO", "LEAFGUARD"], code: "250 SC", kind: "FUNGICIDE", active: "Azoxystrobin", amount: "250 g/L", nafdac: "DEMO-0004", batch: "LG-0126", made: "01/2026", expires: "01/2028", art: LEAF, tone: "#164A2C" },
];

/**
 * Draws one label.
 * @param {typeof LABELS[number]} label The label's text and artwork.
 * @returns {string} The SVG.
 */
function drawLabel(label) {
  /** Draws one printed line. @param {number} y Its height. @param {string} name Its title. @param {string} value Its text. @returns {string} The SVG. */
  const row = (y, name, value) => `
    <text x="110" y="${y}" class="b" font-size="34" fill="${INK}">${name}</text>
    <text x="560" y="${y}" class="m" font-size="38" fill="${INK}">${value}</text>
    <path d="M110 ${y + 24}H1090" stroke="${INK}" stroke-opacity=".3" stroke-width="2"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600" width="1200" height="1600">
  <style>.s{font-family:"Big Shoulders Stencil",sans-serif;font-weight:900}.b{font-family:"Atkinson Hyperlegible Next",sans-serif;font-weight:700}.m{font-family:"Atkinson Hyperlegible Mono",monospace;font-weight:600}</style>
  <rect width="1200" height="1600" fill="${PAPER}"/>
  <rect width="1200" height="104" fill="${INK}"/>
  <text x="600" y="66" class="b" font-size="39" fill="${PAPER}" text-anchor="middle" textLength="1120">${BANNER}</text>
  <rect y="104" width="1200" height="700" fill="${label.tone}"/>
  <text x="80" y="290" class="s" font-size="150" fill="${PAPER}" fill-opacity=".72">${label.name[0]}</text>
  <text x="76" y="500" class="s" font-size="236" fill="${PAPER}" textLength="1040" lengthAdjust="spacingAndGlyphs">${label.name[1]}</text>
  <text x="80" y="690" class="s" font-size="150" fill="${PAPER}">${label.code}</text>
  <text x="84" y="762" class="b" font-size="42" letter-spacing="6" fill="${PAPER}">${label.kind}</text>
  <g transform="translate(960 548)" fill="none" stroke="${PAPER}" stroke-width="11" stroke-linecap="square" stroke-linejoin="miter">${label.art}</g>
  <rect x="70" y="860" width="1060" height="${label.extra ? 286 : 236}" fill="${PAPER_2}" stroke="${INK}" stroke-width="6"/>
  <text x="110" y="926" class="b" font-size="36" letter-spacing="3" fill="${INK}">ACTIVE INGREDIENT</text>
  <text x="110" y="1030" class="b" font-size="74" fill="${INK}">${label.active}</text>
  <text x="1090" y="1030" class="m" font-size="62" fill="${INK}" text-anchor="end">${label.amount}</text>
  ${label.extra ? `<text x="110" y="1104" class="m" font-size="42" fill="${INK}">${label.extra}</text>` : ""}
  ${row(1228, "NAFDAC No.", label.nafdac)}
  ${row(1306, "Batch No.", label.batch)}
  ${row(1384, "Manufacture date", label.made)}
  ${row(1462, "Expiry date", label.expires)}
  <text x="110" y="1548" class="b" font-size="34" fill="${INK}">Net content: 1 litre</text>
  </svg>`;
}

const fonts = "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Mono:wght@600&family=Atkinson+Hyperlegible+Next:wght@700&family=Big+Shoulders+Stencil:opsz,wght@10..72,900&display=block";
const outDir = new URL("../public/samples/", import.meta.url);
const sourceDir = new URL("../mockups/labels/", import.meta.url);
await mkdir(outDir, { recursive: true });
await mkdir(sourceDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 1600 } });
for (const label of LABELS) {
  const svg = drawLabel(label);
  await writeFile(new URL(`${label.id}.svg`, sourceDir), svg);
  await page.setContent(`<link rel="stylesheet" href="${fonts}"><style>body{margin:0}svg{display:block}</style>${svg}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const isReady = await page.evaluate(() => document.fonts.check('900 40px "Big Shoulders Stencil"') && [...document.fonts].some((font) => font.status === "loaded"));
  if (!isReady) throw new Error("The fonts did not load");
  await page.screenshot({ path: new URL(`${label.id}.png`, outDir).pathname });
}
await browser.close();
