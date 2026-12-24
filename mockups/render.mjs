// Renders the 3D phone stills from the captures with React 3D Mockups. Run mockups/capture.mjs first, then: node mockups/render.mjs
import { createRequire } from "node:module";
import { createServer } from "vite";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = new URL("./scene/", import.meta.url).pathname;
const repo = new URL("../", import.meta.url).pathname;

const IMAGES = [
  { path: "public/mockups/how-1-read.png", query: "shots=read", width: 480, height: 720 },
  { path: "public/mockups/how-2-confirm.png", query: "shots=confirm", width: 480, height: 720 },
  { path: "public/mockups/how-3-slip.png", query: "shots=slip", width: 480, height: 720 },
  { path: "mockups/gallery/pestle-three-steps.png", query: "shots=read,confirm,slip&paper=1", width: 1200, height: 800 },
  { path: "mockups/gallery/pestle-verdict.png", query: "shots=slip&paper=1", width: 1200, height: 800 },
];

const server = await createServer({ root, configFile: false, logLevel: "error", cacheDir: `${repo}node_modules/.vite-mockups`, server: { port: 3177, fs: { allow: [repo] } } });
await server.listen();
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
for (const image of IMAGES) {
  const page = await browser.newPage({ viewport: { width: image.width, height: image.height }, deviceScaleFactor: 2 });
  page.on("pageerror", (error) => { throw error; });
  await page.goto(`http://localhost:3177/?${image.query}`);
  const count = image.query.split("&")[0].split(",").length;
  await page.waitForFunction((phones) => document.querySelectorAll("canvas").length === phones && [...document.images].length >= phones && [...document.images].every((shot) => shot.complete && shot.naturalWidth), count, { timeout: 20_000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: repo + image.path, omitBackground: true });
  await page.close();
}
await browser.close();
await server.close();
