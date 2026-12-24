import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readLabel } from "@/lib/read/adaption";
import { LabelReader } from "@/lib/read/parse";
import { DEMO_SAMPLES } from "@/lib/samples";
import type { ReadEvent } from "@/lib/types";

/*
 * The model test of BUILD_GUIDE.md section 2 step 5. It calls Adaption for real, so it runs only with `npm run model-test`.
 * Put private label images (PNG or JPEG) in private-labels/. That folder is git-ignored and must stay that way.
 */
const MODELS = ["gemma-4-31b-it", "qwen3.5-397b"];
const PRIVATE_DIR = "private-labels";
const isOn = process.env.MODEL_TEST === "1";
if (isOn && existsSync(".env.local")) process.loadEnvFile(".env.local");

/**
 * Reads one image with the model that is set.
 * @param path The image file.
 * @returns The events, as the app would receive them.
 */
async function readImage(path: string): Promise<ReadEvent[]> {
  const photo = new Blob([readFileSync(path)], { type: path.endsWith(".png") ? "image/png" : "image/jpeg" });
  const label = new LabelReader();
  const events: ReadEvent[] = [];
  for await (const chunk of readLabel(photo, AbortSignal.timeout(60_000))) events.push(...label.push(chunk));
  events.push(label.finish());
  return events;
}

/**
 * Lists the ingredient lines that were read.
 * @param events The events.
 * @returns One line for each ingredient.
 */
const ingredientLines = (events: ReadEvent[]) =>
  events.flatMap((event) => (event.type === "ingredient" ? [[event.name, event.amount].filter(Boolean).join(" ")] : []));

describe.runIf(isOn).each(MODELS)("%s", (model) => {
  it.each(DEMO_SAMPLES)("reads $name", async (sample) => {
    process.env.ADAPTION_MODEL = model;
    const lines = ingredientLines(await readImage(`public${sample.image}`));
    console.log(model, sample.id, lines);
    expect(lines).toEqual([sample.note]);
  }, 70_000);

  const labels = isOn && existsSync(PRIVATE_DIR) ? readdirSync(PRIVATE_DIR).filter((name) => /\.(png|jpe?g)$/i.test(name)) : [];
  it.runIf(labels.length > 0).each(labels)("reads the private label %s, to be compared by eye", async (name) => {
    process.env.ADAPTION_MODEL = model;
    const events = await readImage(`${PRIVATE_DIR}/${name}`);
    console.log(model, name, ingredientLines(events), events.at(-1));
    expect(events.at(-1)).toEqual({ type: "done" });
  }, 70_000);
});

describe.skipIf(isOn)("model test", () => {
  it.skip("runs with npm run model-test once ADAPTION_API_KEY is set");
});
