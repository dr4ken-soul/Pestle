import { computeVerdict } from "@/lib/rules/verdict";
import { COMMONS_PHOTO_ID } from "@/lib/samples";
import type { Ingredient, SlipData } from "@/lib/types";

/** The day this example was worked out. */
const CHECKED_ON = new Date("2026-12-24T12:00:00Z");

/** What the bottle in the Commons photo prints: paraquat by its Chinese and chemical names, at 24%. No dates are visible. */
const INGREDIENTS: Ingredient[] = [
  {
    id: "example-1",
    name: "Paraquat dichloride",
    amount: "24%",
    sourceText: "1,1'-Dimethyl-4,4'-bipyrid-yliumdichloride 24%",
    region: { x: 0.545, y: 0.48, width: 0.262, height: 0.028 },
    confidence: "high",
  },
];

/**
 * Builds the example slip on the landing page with the same rules and lists as the app.
 * @returns The slip for the Commons photo.
 */
export function exampleSlip(): SlipData {
  const verdict = computeVerdict(INGREDIENTS, undefined, CHECKED_ON);
  return { product: "巴拉刈 (paraquat)", ingredients: INGREDIENTS, verdict, checkedAt: verdict.checkedAt, sample: COMMONS_PHOTO_ID };
}
