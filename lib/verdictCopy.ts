import { formatLong } from "@/lib/date";
import { decidingBan, outcomeOf } from "@/lib/rules/outcome";
import type { Overall, Verdict } from "@/lib/types";

/** Words on the stamp. The third is fixed and never reads "Permitted" or "Safe". */
export const STAMP_WORDS: Record<Overall, string> = {
  banned: "BANNED",
  highly_hazardous: "HIGHLY HAZARDOUS",
  not_on_lists: "NOT ON THE LISTS",
};

/** The verdict in sentence case, for headings and announcements. */
export const VERDICT_NAMES: Record<Overall, string> = {
  banned: "Banned",
  highly_hazardous: "Highly hazardous",
  not_on_lists: "Not on the lists",
};

/**
 * Writes the sentence under the stamp.
 * @param verdict The verdict.
 * @returns The sentence.
 */
export function verdictSentence(verdict: Verdict): string {
  if (verdict.overall === "banned") {
    const ban = decidingBan(verdict.ingredients);
    if (ban) return `${ban.matchedAs ?? ban.name} has been banned in Nigeria since ${formatLong(ban.nafdac.from)}.`;
  }
  if (verdict.overall === "highly_hazardous") {
    const item = verdict.ingredients.find((ingredient) => outcomeOf(ingredient) === "highly_hazardous");
    if (item) {
      const list = item.pan?.listed ? "the PAN list of highly hazardous pesticides" : `the WHO list of class ${item.who?.class} pesticides`;
      return `${item.matchedAs ?? item.name} is on ${list}.`;
    }
  }
  return "None of these ingredients is on the NAFDAC ban list, the PAN list or WHO classes Ia and Ib.";
}
