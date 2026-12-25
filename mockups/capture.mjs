// Captures the real /check screens at 390 x 844 for the mockups.
// Run it against a site that has its Adaption key: node mockups/capture.mjs [https://pestle-eight.vercel.app]
// The reading is real. Its reply is only held after the first ingredient, long enough to take the first picture.
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const app = process.argv[2] ?? "http://localhost:3000";
const out = new URL("./captures/", import.meta.url).pathname;

/** Holds the real reading in the page after its first ingredient until `finishReading` is called. */
function holdReading() {
  const send = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const response = await send(input, init);
    if (input !== "/api/read") return response;
    const lines = (await response.text()).trim().split("\n");
    const half = lines.findIndex((line) => JSON.parse(line).type === "ingredient") + 1;
    const encoder = new TextEncoder();
    const body = new ReadableStream({
      start(controller) {
        /** Passes lines on to the page. @param {string[]} part The lines. */
        const write = (part) => part.forEach((line) => controller.enqueue(encoder.encode(`${line}\n`)));
        write(lines.slice(0, half));
        window.finishReading = () => { write(lines.slice(half)); controller.close(); };
      },
    });
    return new Response(body, { status: response.status });
  };
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
page.setDefaultTimeout(40_000);
await page.addInitScript(holdReading);
await page.goto(`${app}/check?sample=sample-paraquat`);
await page.getByText("Paraquat dichloride 276 g/L").first().waitFor();
await page.waitForTimeout(1200);
await page.screenshot({ path: `${out}read.png` });
await page.evaluate(() => window.finishReading());
await page.getByRole("button", { name: "Check these" }).waitFor();
await page.waitForTimeout(600);
await page.screenshot({ path: `${out}confirm.png` });
await page.getByRole("button", { name: "Check these" }).click();
await page.locator("[data-stamp]").waitFor();
await page.waitForTimeout(1500);
await page.screenshot({ path: `${out}slip.png` });
await browser.close();
