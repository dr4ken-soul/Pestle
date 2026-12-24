/** The three possible outcomes of rule R1. The third is never worded as "safe" or "permitted". */
export type Overall = "banned" | "highly_hazardous" | "not_on_lists";

/** WHO 2019 hazard classes. */
export type WhoClass = "Ia" | "Ib" | "II" | "III" | "U" | "O";

/** How sure the reading model was about a value. */
export type Confidence = "high" | "low";

/** Fractions of the photo's width and height, measured from its top left corner. */
export type Region = { x: number; y: number; width: number; height: number };

/** Label fields that hold a single value. */
export type FieldKey = "product" | "nafdacNo" | "madeOn" | "expiresOn";

/** One line of the NDJSON stream sent by `/api/read`. */
export type ReadEvent =
  | { type: "field"; key: FieldKey; value: string; confidence: Confidence; sourceText?: string }
  | { type: "ingredient"; name: string; amount?: string; confidence: Confidence; sourceText?: string; region?: Region }
  | { type: "done" }
  | { type: "error"; code: ReadErrorCode };

export type ReadErrorCode = "unreadable" | "not_label" | "service_error";

/** An ingredient as confirmed or corrected by the user. */
export type Ingredient = {
  id: string;
  name: string;
  amount?: string;
  sourceText?: string;
  region?: Region;
  confidence?: Confidence;
};

export type IngredientVerdict = {
  id: string;
  name: string;
  matchedAs: string | null;
  cas: string | null;
  nafdac: { banned: boolean; from?: string; source: string } | null;
  pan: { listed: boolean; criteria: string[]; source: string } | null;
  who: { class: WhoClass | null; meaning: string | null; source: string } | null;
  unmatched: boolean;
};

export type Verdict = {
  overall: Overall;
  ingredients: IngredientVerdict[];
  madeAfterBan: boolean | null;
  listVersions: { nafdac: string; pan: "2024-12"; who: "2019" };
  checkedAt: string;
};

/** Everything a finished slip shows. It never holds the photo. */
export type SlipData = {
  product?: string;
  nafdacNo?: string;
  madeOn?: string;
  expiresOn?: string;
  ingredients: Ingredient[];
  verdict: Verdict;
  checkedAt: string;
  sample?: string;
};
