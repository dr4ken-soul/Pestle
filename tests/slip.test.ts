import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import { describe, expect, it } from "vitest";
import { fitWithin } from "@/lib/image/resize";
import { computeVerdict } from "@/lib/rules/verdict";
import { decodeSlip, encodeSlip } from "@/lib/slip/code";
import type { SlipData } from "@/lib/types";

const ingredients = [{ id: "a", name: "Paraquat dichloride", amount: "276 g/L", sourceText: "Paraquat dichloride 276 g/L", region: { x: 0, y: 0, width: 1, height: 1 }, confidence: "high" as const }];
const verdict = computeVerdict(ingredients, "03/2025", new Date("2026-12-24T12:00:00Z"));
const slip: SlipData = { product: "Demo Weedclear 200 SL", madeOn: "03/2025", ingredients, verdict, checkedAt: verdict.checkedAt, sample: "sample-paraquat" };

/**
 * Rewrites the JSON inside a code, as someone altering a link would.
 * @param code The code.
 * @param change Edits the decoded value.
 * @returns The altered code.
 */
function tamper(code: string, change: (value: any) => void): string {
  const value = JSON.parse(decompressFromEncodedURIComponent(code) ?? "null");
  change(value);
  return compressToEncodedURIComponent(JSON.stringify(value));
}

describe("slip codes", () => {
  it("brings back the same results", () => {
    const decoded = decodeSlip(encodeSlip(slip));
    expect(decoded?.verdict).toEqual(verdict);
    expect(decoded).toMatchObject({ product: slip.product, madeOn: "03/2025", sample: "sample-paraquat" });
  });

  it("carries no photo, region or confidence", () => {
    const withPhoto = { ...slip, photo: "data:image/jpeg;base64,AAAA" } as SlipData;
    const json = decompressFromEncodedURIComponent(encodeSlip(withPhoto)) ?? "";
    expect(json).not.toMatch(/data:|base64|photo|region|confidence/);
  });

  it("is safe in a URL and short enough to share", () => {
    const code = encodeSlip(slip);
    expect(encodeURIComponent(code).replace(/%2B/g, "+").replace(/%24/g, "$")).toBe(code);
    expect(code.length).toBeLessThanOrEqual(2000);
  });

  it("drops the label text when a slip gets long", () => {
    const many = Array.from({ length: 6 }, (_, index) => ({ ...ingredients[0], id: `n${index}`, sourceText: `${Math.sin(index)}`.repeat(9) }));
    const long = encodeSlip({ ...slip, ingredients: many, verdict: { ...verdict } });
    expect(decodeSlip(long)?.ingredients).toHaveLength(6);
  });

  it("rejects damaged, altered or foreign codes", () => {
    const code = encodeSlip(slip);
    expect(decodeSlip("")).toBeNull();
    expect(decodeSlip("not a code")).toBeNull();
    expect(decodeSlip(code.slice(0, 40))).toBeNull();
    expect(decodeSlip(tamper(code, (value) => { value.verdict.overall = "not_on_lists"; }))).toBeNull();
    expect(decodeSlip(tamper(code, (value) => { value.verdict.ingredients[0].nafdac.source = "https://example.com/"; }))).toBeNull();
    expect(decodeSlip(tamper(code, (value) => { value.verdict.ingredients[0].nafdac.source = "javascript:alert(1)"; }))).toBeNull();
    expect(decodeSlip(tamper(code, (value) => { value.v = 99; }))).toBeNull();
  });
});

describe("photo size", () => {
  it.each([[4000, 3000, 2048, 1536], [3000, 4000, 1536, 2048], [800, 600, 800, 600], [9000, 2, 2048, 1]])("fits %i by %i to %i by %i", (width, height, toWidth, toHeight) => {
    expect(fitWithin(width, height)).toEqual({ width: toWidth, height: toHeight });
  });
});
