import type { IngredientVerdict, Overall } from "@/lib/types";

/** A banned ingredient with its ban date. */
export type BannedIngredient = IngredientVerdict & { nafdac: { banned: true; from: string; source: string } };

/**
 * Applies rule R1 to one ingredient. Unmatched names never raise or lower a verdict.
 * @param item A checked ingredient.
 * @returns The ingredient's own outcome.
 */
export function outcomeOf(item: IngredientVerdict): Overall {
  if (item.nafdac?.banned) return "banned";
  if (item.pan?.listed || item.who?.class === "Ia" || item.who?.class === "Ib") return "highly_hazardous";
  return "not_on_lists";
}

/**
 * Applies rule R1 to the whole product: the worst ingredient decides.
 * @param items The checked ingredients.
 * @returns The overall outcome.
 */
export function worstOutcome(items: IngredientVerdict[]): Overall {
  const outcomes = items.map(outcomeOf);
  if (outcomes.includes("banned")) return "banned";
  if (outcomes.includes("highly_hazardous")) return "highly_hazardous";
  return "not_on_lists";
}

/**
 * Finds the banned ingredient whose ban came first, which the date rail and the subline name.
 * @param items The checked ingredients.
 * @returns The ingredient, or null when none is banned.
 */
export function decidingBan(items: IngredientVerdict[]): BannedIngredient | null {
  const banned = items.filter((item) => item.nafdac?.banned && item.nafdac.from);
  banned.sort((first, second) => (first.nafdac?.from ?? "").localeCompare(second.nafdac?.from ?? ""));
  return (banned[0] as BannedIngredient | undefined) ?? null;
}
