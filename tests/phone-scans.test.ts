import { describe, expect, it } from "vitest";
import { computeVerdict } from "@/lib/rules/verdict";
import { decodeSlip, encodeSlip } from "@/lib/slip/code";
import type { Ingredient, SlipData } from "@/lib/types";

// Two real products the user photographed on a phone on 26 December 2026. The names and amounts are
// exactly as the live reader returned them; the expected statuses were checked by hand against the
// PAN HHP list (December 2024) and the WHO 2019 classification.
const CHECKED_ON = new Date("2026-12-26T09:00:00Z");

const insecticide: Ingredient[] = [
  { id: "i1", name: "Deltamethrin", amount: "1.225%" },
  { id: "i2", name: "Pyrethrin", amount: "1.20%" },
  { id: "i3", name: "Piperonyl butoxide", amount: "1.20%" },
];
const malathion: Ingredient[] = [{ id: "i4", name: "Malathion", amount: "50.0%" }];

/**
 * Finds one ingredient's result in a verdict.
 * @param ingredients The verdict's ingredient results.
 * @param name The name as read.
 * @returns The result, which the test expects to exist.
 */
function resultFor<T extends { name: string }>(ingredients: T[], name: string): T {
  const found = ingredients.find((item) => item.name === name);
  if (!found) throw new Error(`No result for ${name}`);
  return found;
}

describe("real phone scans", () => {
  it("rates the three-ingredient insecticide highly hazardous because of deltamethrin and pyrethrins", () => {
    const verdict = computeVerdict(insecticide, undefined, CHECKED_ON);
    expect(verdict.overall).toBe("highly_hazardous");

    const deltamethrin = resultFor(verdict.ingredients, "Deltamethrin");
    expect(deltamethrin).toMatchObject({ cas: "52918-63-5", unmatched: false, nafdac: { banned: false }, pan: { listed: true }, who: { class: "II" } });

    const pyrethrin = resultFor(verdict.ingredients, "Pyrethrin");
    expect(pyrethrin).toMatchObject({ matchedAs: "Pyrethrins", cas: "8003-34-7", pan: { listed: true }, who: { class: "II" } });

    const synergist = resultFor(verdict.ingredients, "Piperonyl butoxide");
    expect(synergist).toMatchObject({ cas: "51-03-6", nafdac: { banned: false }, pan: { listed: false }, who: { class: "U" } });
  });

  it("rates malathion highly hazardous on the PAN list, not banned in Nigeria", () => {
    const verdict = computeVerdict(malathion, undefined, CHECKED_ON);
    expect(verdict.overall).toBe("highly_hazardous");
    expect(resultFor(verdict.ingredients, "Malathion")).toMatchObject({ cas: "121-75-5", nafdac: { banned: false }, pan: { listed: true }, who: { class: "III" } });
    expect(verdict.madeAfterBan).toBeNull();
  });

  it("keeps the same results through a shared slip link, with no date rail when no date was read", () => {
    const verdict = computeVerdict(insecticide, undefined, CHECKED_ON);
    const slip: SlipData = { product: "Gravista Insecticide", ingredients: insecticide, verdict, checkedAt: verdict.checkedAt };
    const decoded = decodeSlip(encodeSlip(slip));
    expect(decoded?.verdict).toEqual(verdict);
    expect(decoded?.madeOn).toBeUndefined();
  });
});
