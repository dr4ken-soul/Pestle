import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import { worstOutcome } from "@/lib/rules/outcome";
import type { Ingredient, IngredientVerdict, SlipData, Verdict, WhoClass } from "@/lib/types";

const VERSION = 1;
const MAX_CODE = 2000;
const WHO_CLASSES: WhoClass[] = ["Ia", "Ib", "II", "III", "U", "O"];
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Hosts that publish the lists. A shared link may only point at these. */
const SOURCE_HOSTS = ["nafdac.gov.ng", "pan-international.org", "pan-uk.org", "who.int"];

/**
 * Compresses the slip's results.
 * @param slip The slip.
 * @param withSourceText Whether to keep the matched label text.
 * @returns The code.
 */
function pack(slip: SlipData, withSourceText: boolean): string {
  const ingredients = slip.ingredients.map(({ id, name, amount, sourceText }) => ({
    id, name, ...(amount ? { amount } : {}), ...(withSourceText && sourceText ? { sourceText } : {}),
  }));
  const { product, nafdacNo, madeOn, expiresOn, verdict, checkedAt, sample } = slip;
  return compressToEncodedURIComponent(JSON.stringify({ v: VERSION, product, nafdacNo, madeOn, expiresOn, ingredients, verdict, checkedAt, sample }));
}

/**
 * Encodes a slip for its link. Only results are included, never the photo or anything about the device.
 * @param slip The slip.
 * @returns A code that is safe inside a URL path.
 */
export function encodeSlip(slip: SlipData): string {
  const full = pack(slip, true);
  return full.length > MAX_CODE ? pack(slip, false) : full;
}

/**
 * Checks for a plain object.
 * @param value Any value.
 * @returns True for a plain object.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Accepts a string up to a length.
 * @param value Any value.
 * @param limit The longest string to accept.
 * @returns The string, or undefined.
 */
function text(value: unknown, limit = 200): string | undefined {
  return typeof value === "string" && value.length > 0 && value.length <= limit ? value : undefined;
}

/**
 * Accepts a link only when it points at one of the list publishers.
 * @param value Any value.
 * @returns True for a trusted source link.
 */
function isSource(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && SOURCE_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));
  } catch {
    return false;
  }
}

/**
 * Validates one ingredient's result.
 * @param value The decoded value.
 * @returns The result, or null when anything is out of place.
 */
function readItem(value: unknown): IngredientVerdict | null {
  if (!isRecord(value)) return null;
  const id = text(value.id, 40);
  const name = text(value.name);
  if (!id || !name) return null;
  const base = { id, name, matchedAs: text(value.matchedAs) ?? null, cas: text(value.cas, 40) ?? null };
  if (value.unmatched === true) return { ...base, nafdac: null, pan: null, who: null, unmatched: true };
  const { nafdac, pan, who } = value;
  if (!isRecord(nafdac) || !isRecord(pan) || !isRecord(who)) return null;
  if (!isSource(nafdac.source) || !isSource(pan.source) || !isSource(who.source)) return null;
  if (typeof nafdac.banned !== "boolean" || typeof pan.listed !== "boolean" || !Array.isArray(pan.criteria)) return null;
  const from = text(nafdac.from, 10);
  if (nafdac.banned && (!from || !ISO_DATE.test(from))) return null;
  const whoClass = who.class === null ? null : WHO_CLASSES.find((item) => item === who.class);
  if (whoClass === undefined) return null;
  return {
    ...base,
    nafdac: { banned: nafdac.banned, ...(from ? { from } : {}), source: nafdac.source },
    pan: { listed: pan.listed, criteria: pan.criteria.filter((item): item is string => typeof item === "string"), source: pan.source },
    who: { class: whoClass, meaning: text(who.meaning) ?? null, source: who.source },
    unmatched: false,
  };
}

/**
 * Validates the verdict and checks that its overall result follows from its ingredients.
 * @param value The decoded value.
 * @returns The verdict, or null when it does not hold together.
 */
function readVerdict(value: unknown): Verdict | null {
  if (!isRecord(value) || !Array.isArray(value.ingredients) || value.ingredients.length === 0 || !isRecord(value.listVersions)) return null;
  const items = value.ingredients.map(readItem);
  if (items.some((item) => item === null)) return null;
  const ingredients = items as IngredientVerdict[];
  const checkedAt = text(value.checkedAt, 10);
  const nafdac = text(value.listVersions.nafdac, 10);
  if (!checkedAt || !ISO_DATE.test(checkedAt) || !nafdac || value.overall !== worstOutcome(ingredients)) return null;
  return {
    overall: worstOutcome(ingredients),
    ingredients,
    madeAfterBan: typeof value.madeAfterBan === "boolean" ? value.madeAfterBan : null,
    listVersions: { nafdac, pan: "2024-12", who: "2019" },
    checkedAt,
  };
}

/**
 * Decodes a slip from its link and rejects anything that is damaged or altered out of shape.
 * @param code The code from the URL.
 * @returns The slip, or null when the link is broken.
 */
export function decodeSlip(code: string): SlipData | null {
  try {
    const json = decompressFromEncodedURIComponent(code);
    const value: unknown = json ? JSON.parse(json) : null;
    if (!isRecord(value) || value.v !== VERSION || !Array.isArray(value.ingredients)) return null;
    const verdict = readVerdict(value.verdict);
    if (!verdict) return null;
    const ingredients: Ingredient[] = [];
    for (const item of value.ingredients) {
      if (!isRecord(item)) return null;
      const id = text(item.id, 40);
      const name = text(item.name);
      if (!id || !name) return null;
      const amount = text(item.amount);
      const sourceText = text(item.sourceText);
      ingredients.push({ id, name, ...(amount ? { amount } : {}), ...(sourceText ? { sourceText } : {}) });
    }
    return {
      product: text(value.product), nafdacNo: text(value.nafdacNo), madeOn: text(value.madeOn), expiresOn: text(value.expiresOn),
      ingredients, verdict, checkedAt: verdict.checkedAt, sample: text(value.sample, 60),
    };
  } catch {
    return null;
  }
}
