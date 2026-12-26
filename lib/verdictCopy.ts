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
 * Writes an ingredient's name as it sits inside a sentence: lower case after the first word, as
 * common names of pesticides are, unless the name starts with an abbreviation such as MCPA.
 * @param name The name as shown in the ledger.
 * @param isFirst Whether the name opens the sentence.
 * @returns The name for the sentence.
 */
function nameInSentence(name: string, isFirst: boolean): string {
  if (isFirst || /^[A-Z0-9]{2}/.test(name)) return name;
  return name.charAt(0).toLowerCase() + name.slice(1);
}

/**
 * Joins names the British way, with no comma before the last "and".
 * @param names The names, already in sentence form.
 * @returns For example "A", "A and B" or "A, B and C".
 */
function joinNames(names: string[]): string {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/**
 * Groups ingredient names under a shared key, keeping first-seen order and dropping repeats,
 * so two lines read as the same ingredient are named once.
 * @param entries Each ingredient's key and display name.
 * @returns One group per key.
 */
function groupNames(entries: { key: string; name: string }[]): { key: string; names: string[] }[] {
  const groups: { key: string; names: string[] }[] = [];
  const seen = new Set<string>();
  for (const { key, name } of entries) {
    if (seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    const group = groups.find((item) => item.key === key);
    if (group) group.names.push(name);
    else groups.push({ key, names: [name] });
  }
  return groups;
}

/**
 * Writes one clause per group, the first naming its ingredients in full and opening the sentence.
 * @param groups The groups in the order they are named.
 * @param predicate The words after the names, for one ingredient and for several.
 * @returns The clauses joined into one sentence, with its full stop.
 */
function writeClauses(groups: { key: string; names: string[] }[], predicate: (key: string, isPlural: boolean) => string): string {
  let isFirst = true;
  const clauses = groups.map(({ key, names }) => {
    const words = joinNames(names.map((name) => {
      const written = nameInSentence(name, isFirst);
      isFirst = false;
      return written;
    }));
    return `${words} ${predicate(key, names.length > 1)}`;
  });
  // Separate clauses take a comma before the last "and", for example "A has been banned since X, and B since Y".
  const sentence = clauses.length < 2 ? clauses.join("") : `${clauses.slice(0, -1).join(", ")}, and ${clauses[clauses.length - 1]}`;
  return `${sentence}.`;
}

/**
 * Writes the sentence under the stamp. It names every ingredient that decides the verdict, so a
 * product with two banned or two hazardous ingredients never reads as if only one were the problem.
 * @param verdict The verdict.
 * @returns The sentence.
 */
export function verdictSentence(verdict: Verdict): string {
  const named = (item: Verdict["ingredients"][number]) => item.matchedAs ?? item.name;
  if (verdict.overall === "banned") {
    const first = decidingBan(verdict.ingredients);
    const banned = verdict.ingredients.filter((item) => item.nafdac?.banned && item.nafdac.from);
    if (first && banned.length) {
      banned.sort((one, two) => (one.nafdac?.from ?? "").localeCompare(two.nafdac?.from ?? ""));
      const groups = groupNames(banned.map((item) => ({ key: item.nafdac?.from ?? "", name: named(item) })));
      return writeClauses(groups, (from, isPlural) => (from === groups[0].key ? `${isPlural ? "have" : "has"} been banned in Nigeria since ${formatLong(from)}` : `since ${formatLong(from)}`));
    }
  }
  if (verdict.overall === "highly_hazardous") {
    const hazardous = verdict.ingredients.filter((item) => outcomeOf(item) === "highly_hazardous");
    if (hazardous.length) {
      // PAN-listed ingredients first, then any that are hazardous only by their WHO class, one clause per class.
      const ordered = [...hazardous.filter((item) => item.pan?.listed), ...hazardous.filter((item) => !item.pan?.listed)];
      const groups = groupNames(ordered.map((item) => ({ key: item.pan?.listed ? "pan" : `who-${item.who?.class}`, name: named(item) })));
      return writeClauses(groups, (key, isPlural) => {
        const list = key === "pan" ? "the PAN list of highly hazardous pesticides" : `the WHO list of class ${key.slice(4)} pesticides`;
        return `${isPlural ? "are" : "is"} on ${list}`;
      });
    }
  }
  return "None of these ingredients is on the NAFDAC ban list, the PAN list or WHO classes Ia and Ib.";
}
