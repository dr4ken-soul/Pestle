// Captures the real /check screens at 390 x 844 for the mockups.
// Run the app first, then: node mockups/capture.mjs [http://localhost:3000]
// The label reader needs a key, so its reply is replayed here with what the sample label prints. The verdict comes from the real /api/check.
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const app = process.argv[2] ?? "http://localhost:3000";
const out = new URL("./captures/", import.meta.url).pathname;

/** Replaces the reading request in the page with one that stops half way until `finishReading` is called. */
function replayReading() {
  const send = window.fetch.bind(window);
  const first = [
    { type: "field", key: "product", value: "Demo Weedclear 200 SL", confidence: "high" },
    { type: "ingredient", name: "Paraquat dichloride", amount: "276 g/L", confidence: "high" },
  ];
  const rest = [
    { type: "field", key: "nafdacNo", value: "DEMO-0001", confidence: "high" },
    { type: "field", key: "madeOn", value: "2025-03", confidence: "high" },
    { type: "field", key: "expiresOn", value: "2027-03", confidence: "high" },
    { type: "done" },
  ];
  window.fetch = (input, init) => {
    if (input !== "/api/read") return send(input, init);
    const encoder = new TextEncoder();
    const body = new ReadableStream({
      start(controller) {
        /** Sends events to the page. @param {object[]} events The events. */
        const write = (events) => events.forEach((event) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`)));
        write(first);
        window.finishReading = () => { write(rest); controller.close(); };
      },
    });
    return Promise.resolve(new Response(body, { status: 200 }));
  };
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
page.setDefaultTimeout(10_000);
await page.addInitScript(replayReading);
await page.goto(`${app}/check?sample=sample-paraquat`);
await page.getByText("Paraquat dichloride").first().waitFor();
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
