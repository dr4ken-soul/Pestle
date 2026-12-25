import { describe, expect, it } from "vitest";
import { LabelReader } from "@/lib/read/parse";
import type { ReadEvent } from "@/lib/types";

const REPLY = {
  status: "ok",
  product: { value: "Demo Weedclear 200 SL", confidence: "high", source_text: "DEMO WEEDCLEAR 200 SL" },
  ingredients: [
    { name: "Paraquat dichloride", amount: "276 g/L", confidence: "high", source_text: "Paraquat dichloride 276 g/L", region: [0.1, 0.6, 0.5, 0.05] },
    { name: "Atrazine", amount: null, confidence: "low", source_text: null, region: [0.9, 0.9, 0.5, 0.5] },
  ],
  nafdac_no: null,
  made_on: { value: "03/2025", confidence: "high", source_text: "Manufacture date 03/2025" },
  expires_on: { value: "", confidence: "low", source_text: null },
};

/**
 * Feeds a reply to the reader in pieces.
 * @param text The whole reply.
 * @param size The length of each piece.
 * @returns Every event, with the closing event last.
 */
function readAll(text: string, size = 7): ReadEvent[] {
  const reader = new LabelReader();
  const events: ReadEvent[] = [];
  for (let index = 0; index < text.length; index += size) events.push(...reader.push(text.slice(index, index + size)));
  return [...events, reader.finish()];
}

describe("LabelReader", () => {
  it("gives the same events however the reply is cut", () => {
    const whole = readAll(JSON.stringify(REPLY), 100_000);
    for (const size of [1, 2, 3, 11, 64]) expect(readAll(JSON.stringify(REPLY), size)).toEqual(whole);
    expect(whole.map((event) => event.type)).toEqual(["field", "ingredient", "ingredient", "field", "done"]);
  });

  it("sends a field before the reply has finished", () => {
    const reader = new LabelReader();
    const text = JSON.stringify(REPLY);
    expect(reader.push(text.slice(0, text.indexOf('"ingredients"')))).toHaveLength(1);
  });

  it("keeps a region inside the photo and drops one outside it", () => {
    const [first, second] = readAll(JSON.stringify(REPLY)).filter((event) => event.type === "ingredient");
    expect(first).toMatchObject({ region: { x: 0.1, y: 0.6, width: 0.5, height: 0.05 } });
    expect(second).not.toHaveProperty("region");
    expect(second).toMatchObject({ confidence: "low" });
  });

  it("accepts a reply wrapped in a code fence", () => {
    expect(readAll(`\`\`\`json\n${JSON.stringify(REPLY, null, 2)}\n\`\`\``).at(-1)).toEqual({ type: "done" });
  });

  it("leaves out a placeholder copied from the instructions", () => {
    const events = readAll(JSON.stringify({ ...REPLY, nafdac_no: { value: "<as printed>", confidence: "high", source_text: "<line>" } }));
    expect(events.at(-1)).toEqual({ type: "done" });
    expect(JSON.stringify(events)).not.toContain("<as printed>");
  });

  it("reports a photo that is not a label", () => {
    expect(readAll(JSON.stringify({ ...REPLY, status: "not_label" }))).toEqual([{ type: "error", code: "not_label" }]);
  });

  it.each([
    ["prose", "I can see a bottle of paraquat."],
    ["nothing", ""],
    ["a cut reply", JSON.stringify(REPLY).slice(0, -20)],
    ["broken JSON", '{"status":"ok","product":{"value":nope}}'],
    ["the wrong shape", JSON.stringify({ ...REPLY, ingredients: ["Paraquat"] })],
    ["a wrong field type", JSON.stringify({ ...REPLY, product: "Weedclear" })],
    ["no status", JSON.stringify({ product: REPLY.product })],
    ["no readable field", JSON.stringify({ status: "ok", product: null, ingredients: [], nafdac_no: null, made_on: null, expires_on: null })],
  ])("turns %s into unreadable", (_, text) => {
    expect(readAll(text).at(-1)).toEqual({ type: "error", code: "unreadable" });
  });
});
