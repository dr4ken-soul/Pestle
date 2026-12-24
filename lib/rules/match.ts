import { distance } from "fastest-levenshtein";

/** Words that name a salt or ester form and can follow the active ingredient. */
const SALT_WORDS = new Set([
  "dichloride", "dibromide", "chloride", "hydrochloride", "hydrogen", "oxalate",
  "isopropylamine", "isopropylammonium", "ipa", "potassium", "sodium", "ammonium", "diammonium",
  "monoammonium", "dimethylammonium", "dimethylamine", "amine", "trimesium", "trolamine",
  "salt", "salts", "ester", "ion", "cation", "acid", "technical", "tech",
]);

/** Bases that are a different substance once the salt word is removed, so they are never shortened. */
const KEEP_WHOLE = new Set(["ethylene", "methylene", "propylene", "calcium", "sodium", "hydrogen", "mercuric", "mercurous"]);

const AMOUNT = /\b\d+(?:[.,]\d+)?\s*(?:g\s*\/\s*(?:l|kg)|gm?\s*\/\s*lt?r?|mg\s*\/\s*(?:l|kg)|%(?:\s*(?:w\s*\/\s*[wv]|v\s*\/\s*v))?)/gi;

/** One bracketed part with no brackets inside it. Applied twice, it clears one part nested in another. */
const BRACKETED = /\([^()]*\)/g;

/**
 * Reduces an ingredient name to a comparable form without changing which substance it names.
 * @param name The name as printed, typed or listed.
 * @returns Lower case words with amounts, brackets and joining marks removed.
 */
export function normaliseName(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/λ/g, "lambda ")
    .replace(/α/g, "alpha ")
    .replace(/β/g, "beta ")
    .replace(/γ/g, "gamma ")
    .replace(AMOUNT, " ")
    .replace(BRACKETED, " ")
    .replace(BRACKETED, " ")
    .replace(/[-_/*†‡:.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Removes trailing salt words, so "paraquat dichloride" becomes "paraquat".
 * @param normalised A name from `normaliseName`.
 * @returns The base name, or the same name when shortening it would change the substance.
 */
export function stripSalt(normalised: string): string {
  const words = normalised.split(" ");
  while (words.length > 1 && SALT_WORDS.has(words[words.length - 1])) words.pop();
  const base = words.join(" ");
  return KEEP_WHOLE.has(base) ? normalised : base;
}

/**
 * Finds the active ingredient inside phrases such as "isopropylamine salt of glyphosate".
 * @param normalised A name from `normaliseName`.
 * @returns The ingredient the phrase is about, or the same name.
 */
export function activePart(normalised: string): string {
  const salt = /\b(?:salt|ester|form)s? of (.+)$/.exec(normalised);
  const named = salt ? salt[1] : normalised;
  return named.split(" as ")[0].split(" in the form of ")[0].trim() || normalised;
}

/**
 * Keeps only letters and digits, because labels break long chemical names in different places.
 * @param normalised A name from `normaliseName`.
 * @returns The name with no spaces or marks.
 */
export function compactName(normalised: string): string {
  return normalised.replace(/[^\p{L}\p{N}]/gu, "");
}

/**
 * Lists the forms of a name to look up, most specific first.
 * @param name Any spelling of the name.
 * @param aliases Compact variants mapped to the listed name.
 * @returns Distinct lookup keys.
 */
export function lookupKeys(name: string, aliases: ReadonlyMap<string, string>): string[] {
  const whole = normaliseName(name);
  const base = stripSalt(activePart(whole));
  const keys = [whole, aliases.get(compactName(whole)), base, aliases.get(compactName(base))];
  return [...new Set(keys.filter((key): key is string => Boolean(key)))];
}

/**
 * Finds the closest known name within two edits, for names of six letters or more.
 * @param name Any spelling of the name.
 * @param known Every normalised name in the lists.
 * @returns The closest name, or null when nothing is close or two names are equally close.
 */
export function closestName(name: string, known: Iterable<string>): string | null {
  const target = stripSalt(activePart(normaliseName(name)));
  if (target.replace(/[^a-z]/g, "").length < 6) return null;
  let best: string | null = null;
  let bestDistance = 3;
  let isTied = false;
  for (const candidate of known) {
    if (candidate.length < 6 || Math.abs(candidate.length - target.length) > 2) continue;
    const gap = distance(target, candidate);
    if (gap < bestDistance) {
      best = candidate;
      bestDistance = gap;
      isTied = false;
    } else if (gap === bestDistance && best !== null && candidate !== best) {
      isTied = true;
    }
  }
  return isTied ? null : best;
}
