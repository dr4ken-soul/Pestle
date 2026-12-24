import { isOnOrAfter, lagosDate, parseLabelDate } from "@/lib/date";
import { bundledLists, type Lists } from "@/lib/lists";
import { decidingBan, worstOutcome } from "@/lib/rules/outcome";
import { activePart, closestName, lookupKeys, normaliseName, stripSalt } from "@/lib/rules/match";
import { NAFDAC_VERSION } from "@/lib/editions";
import type { Ingredient, IngredientVerdict, Verdict, WhoClass } from "@/lib/types";

/** Class meanings as worded in the WHO Recommended Classification, 2019 edition. */
export const WHO_MEANINGS: Record<WhoClass, string> = {
  Ia: "Extremely hazardous",
  Ib: "Highly hazardous",
  II: "Moderately hazardous",
  III: "Slightly hazardous",
  U: "Unlikely to present acute hazard in normal use",
  O: "Obsolete as a pesticide, not classified",
};

/**
 * Finds a list row by the first lookup key that the list holds.
 * @param index The list lookup.
 * @param keys Lookup keys, most specific first.
 * @returns The row, or undefined.
 */
function findRow<Row>(index: Map<string, Row>, keys: string[]): Row | undefined {
  for (const key of keys) {
    const row = index.get(key);
    if (row) return row;
  }
  return undefined;
}

/**
 * Checks one ingredient against the three lists.
 * @param ingredient The ingredient the user confirmed.
 * @param lists The indexed lists.
 * @returns Its status on each list, or an unmatched result.
 */
export function checkIngredient(ingredient: Ingredient, lists: Lists): IngredientVerdict {
  /** Looks for a name on any list. @param key The lookup key. @returns Whether one of them has it. */
  const isKnown = (key: string) => lists.nafdac.has(key) || lists.pan.has(key) || lists.who.has(key);
  let keys = lookupKeys(ingredient.name, lists.aliases);
  let hit = keys.find(isKnown);
  if (!hit) {
    const close = closestName(ingredient.name, lists.known);
    if (close) {
      keys = lookupKeys(close, lists.aliases);
      hit = keys.find(isKnown);
    }
  }
  if (!hit) {
    return { id: ingredient.id, name: ingredient.name, matchedAs: null, cas: null, nafdac: null, pan: null, who: null, unmatched: true };
  }

  const nafdac = findRow(lists.nafdac, keys);
  const pan = findRow(lists.pan, keys);
  const who = findRow(lists.who, keys);
  const typed = normaliseName(ingredient.name);
  const isSameName = hit === typed || hit === stripSalt(activePart(typed));
  return {
    id: ingredient.id,
    name: ingredient.name,
    matchedAs: isSameName ? null : (lists.display.get(hit) ?? nafdac?.name ?? pan?.name ?? who?.name ?? hit),
    cas: pan?.cas ?? who?.cas ?? null,
    nafdac: nafdac ? { banned: true, from: nafdac.from, source: nafdac.source_url } : { banned: false, source: lists.listPages.nafdac },
    pan: pan ? { listed: true, criteria: pan.criteria, source: pan.source_url } : { listed: false, criteria: [], source: lists.listPages.pan },
    who: who ? { class: who.class, meaning: WHO_MEANINGS[who.class], source: who.source_url } : { class: null, meaning: null, source: lists.listPages.who },
    unmatched: false,
  };
}

/**
 * Computes the verdict under rules R1 to R4. The manufacture date is evidence only and never changes the outcome.
 * @param ingredients The ingredients the user confirmed.
 * @param madeOn The manufacture date as read.
 * @param now The time of the check.
 * @param lists The indexed lists.
 * @returns The verdict with a source for every claim.
 */
export function computeVerdict(ingredients: Ingredient[], madeOn: string | undefined, now: Date, lists: Lists = bundledLists): Verdict {
  const items = ingredients.map((ingredient) => checkIngredient(ingredient, lists));
  const ban = decidingBan(items);
  const made = parseLabelDate(madeOn);
  return {
    overall: worstOutcome(items),
    ingredients: items,
    madeAfterBan: ban && made ? isOnOrAfter(made, ban.nafdac.from) : null,
    listVersions: { nafdac: NAFDAC_VERSION, pan: "2024-12", who: "2019" },
    checkedAt: lagosDate(now),
  };
}
