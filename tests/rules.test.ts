import { describe, expect, it } from "vitest";
import nafdacJson from "@/data/nafdac-bans.json";
import panJson from "@/data/pan-hhp-2024.json";
import whoJson from "@/data/who-2019.json";
import { bundledLists } from "@/lib/lists";
import { closestName, normaliseName, stripSalt } from "@/lib/rules/match";
import { computeVerdict } from "@/lib/rules/verdict";
import { STAMP_WORDS, verdictSentence } from "@/lib/verdictCopy";
import type { Ingredient, Overall } from "@/lib/types";

const NOW = new Date("2026-12-24T12:00:00Z");

/**
 * Computes a verdict from plain names.
 * @param names The ingredient names.
 * @param madeOn The manufacture date as read.
 * @returns The verdict.
 */
function check(names: string[], madeOn?: string) {
  const ingredients: Ingredient[] = names.map((name, index) => ({ id: `i${index}`, name }));
  return computeVerdict(ingredients, madeOn, NOW);
}

describe("bundled lists", () => {
  it("gives every row a source, an edition and a retrieval date", () => {
    const rows = [...nafdacJson.rows, ...nafdacJson.household_only, ...panJson.rows, ...whoJson.rows];
    for (const row of rows) {
      expect(row.source_url, JSON.stringify(row)).toMatch(/^https:\/\//);
      expect(row.edition.length).toBeGreaterThan(5);
      expect(row.retrieved_on).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("holds the 15 sourced NAFDAC bans with their dates", () => {
    expect(nafdacJson.rows).toHaveLength(15);
    const dates = Object.fromEntries(nafdacJson.rows.map((row) => [row.name, row.from]));
    expect(dates).toMatchObject({ Paraquat: "2024-01-01", Chlorpyrifos: "2024-11-01", Atrazine: "2025-01-01", Carbofuran: "2023-05-02", Thiamethoxam: "2026-01-01" });
  });

  it("holds PAN rows 1 to 358 with no gaps", () => {
    expect(panJson.rows.map((row) => row.row)).toEqual(Array.from({ length: 358 }, (_, index) => index + 1));
  });

  it("has glyphosate at PAN row 191 and no azoxystrobin", () => {
    const glyphosate = panJson.rows.find((row) => row.row === 191);
    expect(glyphosate).toMatchObject({ name: "Glyphosate", cas: "1071-83-6" });
    expect(panJson.rows.some((row) => row.names.some((name) => /azoxystrobin/i.test(name)))).toBe(false);
  });

  it("matches the WHO pages quoted in the specification", () => {
    /** Finds a WHO row. @param name Its printed name. @returns The row. */
    const find = (name: string) => whoJson.rows.find((row) => row.name === name);
    expect(find("Paraquat")).toMatchObject({ class: "II", table: 3, page: 36 });
    expect(find("Glyphosate")).toMatchObject({ class: "III", table: 4, page: 44 });
    expect(find("Azoxystrobin")).toMatchObject({ class: "U", table: 5, page: 49 });
  });

  it("points every alias at a listed name", () => {
    const { aliases, nafdac, pan, who } = bundledLists;
    for (const [variant, target] of aliases) {
      const key = [target, stripSalt(target)].find((name) => nafdac.has(name) || pan.has(name) || who.has(name));
      expect(key, `${variant} to ${target}`).toBeDefined();
    }
  });
});

describe("matching", () => {
  it.each([
    ["Paraquat dichloride 276 g/L", "paraquat"],
    ["GLYPHOSATE-ISOPROPYLAMMONIUM", "glyphosate"],
    ["λ-cyhalothrin", "lambda cyhalothrin"],
    ["Ethylene dibromide", "ethylene dibromide"],
  ])("reduces %s to %s", (name, expected) => {
    expect(stripSalt(normaliseName(name))).toBe(expected);
  });

  it("does not guess when two names are equally close", () => {
    expect(closestName("abcdefx", ["abcdefy", "abcdefz"])).toBeNull();
    expect(closestName("ddt", ["ddv"])).toBeNull();
  });

  it.each(["Isopropylamine salt of glyphosate", "Glyphosate as isopropylamine salt", "glyphosate (IPA salt) 480 g/l", "Glyphosat"])("finds glyphosate in %s", (name) => {
    expect(check([name]).ingredients[0]).toMatchObject({ unmatched: false, cas: "1071-83-6" });
  });

  it.each([["DDVP", "62-73-7"], ["Lambda-cyhalothrin", "91465-08-6"], ["Alpha cypermethrin", "67375-30-8"], ["Lindane", "58-89-9"], ["Cypermethrin", "52315-07-8"], ["Thiram", "137-26-8"]])(
    "finds %s on the PAN or WHO list", (name, cas) => {
      expect(check([name]).ingredients[0]).toMatchObject({ unmatched: false, cas });
    },
  );

  it.each(["巴拉刈", "1,1'-Dimethyl-4,4'-bipyrid-yliumdichloride", "1,1’-dimethyl-4,4’-bipyridylium dichloride 24%"])("reads %s on the Commons bottle as paraquat", (name) => {
    expect(check([name])).toMatchObject({ overall: "banned", ingredients: [{ matchedAs: "Paraquat" }] });
  });

  it("says what a corrected spelling was matched as", () => {
    expect(check(["Paraqat"]).ingredients[0].matchedAs).toBe("Paraquat");
    expect(check(["Paraquat"]).ingredients[0].matchedAs).toBeNull();
  });
});

describe("verdict rules", () => {
  it.each<[string, string[], Overall]>([
    ["sample-paraquat", ["Paraquat dichloride"], "banned"],
    ["sample-atrazine", ["Atrazine"], "banned"],
    ["sample-glyphosate", ["Glyphosate"], "highly_hazardous"],
    ["sample-clear", ["Azoxystrobin"], "not_on_lists"],
    ["commons-paraquat-changhua", ["Paraquat"], "banned"],
  ])("gives %s its expected verdict", (_, names, expected) => {
    expect(check(names).overall).toBe(expected);
  });

  it("lets the worst ingredient decide (R1)", () => {
    expect(check(["Azoxystrobin", "Glyphosate"]).overall).toBe("highly_hazardous");
    expect(check(["Azoxystrobin", "Glyphosate", "Atrazine"]).overall).toBe("banned");
  });

  it("counts WHO class Ib as highly hazardous on its own", () => {
    const result = check(["Coumatetralyl"]);
    expect(result.ingredients[0].who?.class).toBe("Ib");
    expect(result.overall).toBe("highly_hazardous");
  });

  it("says Banned whatever the manufacture date, and uses the date as evidence only (R2)", () => {
    expect(check(["Paraquat"], "03/2025")).toMatchObject({ overall: "banned", madeAfterBan: true });
    expect(check(["Paraquat"], "06/2020")).toMatchObject({ overall: "banned", madeAfterBan: false });
    expect(check(["Paraquat"])).toMatchObject({ overall: "banned", madeAfterBan: null });
  });

  it("never lets an unmatched name change the verdict (R3)", () => {
    for (const name of ["Azoxystrobin", "Glyphosate", "Paraquat"]) {
      const mixed = check([name, "Zzqwertyol"]);
      expect(mixed.overall).toBe(check([name]).overall);
      expect(mixed.ingredients[1]).toMatchObject({ unmatched: true, nafdac: null, pan: null, who: null });
    }
  });

  it("does not ban the products being reclassified to household use", () => {
    for (const name of ["Fipronil", "Permethrin", "Cyfluthrin", "Amitraz"]) expect(check([name]).overall).not.toBe("banned");
  });

  it("gives every claim a source", () => {
    for (const name of ["Paraquat", "Glyphosate", "Azoxystrobin", "Atrazine"]) {
      const [item] = check([name]).ingredients;
      expect([item.nafdac?.source, item.pan?.source, item.who?.source].every((link) => link?.startsWith("https://"))).toBe(true);
    }
  });

  it("words the third verdict exactly", () => {
    expect(STAMP_WORDS.not_on_lists).toBe("NOT ON THE LISTS");
    expect(Object.values(STAMP_WORDS).join(" ")).not.toMatch(/safe|permitted|approved/i);
  });

  it("names the ban date in the sentence", () => {
    expect(verdictSentence(check(["Paraquat"]))).toBe("Paraquat has been banned in Nigeria since 1 January 2024.");
    expect(verdictSentence(check(["Glyphosate"]))).toBe("Glyphosate is on the PAN list of highly hazardous pesticides.");
  });

  it("names every banned ingredient, grouped by ban date in the order the bans came", () => {
    expect(verdictSentence(check(["Diquat dibromide", "Ametryn"]))).toBe("Diquat dibromide and ametryn have been banned in Nigeria since 1 January 2025.");
    expect(verdictSentence(check(["Atrazine", "Paraquat"]))).toBe("Paraquat has been banned in Nigeria since 1 January 2024, and atrazine since 1 January 2025.");
    expect(verdictSentence(check(["Atrazine", "Paraquat", "Chlorpyrifos"]))).toBe("Paraquat has been banned in Nigeria since 1 January 2024, chlorpyrifos since 1 November 2024, and atrazine since 1 January 2025.");
  });

  it("names only the banned ingredients when a banned product also holds a hazardous one", () => {
    expect(verdictSentence(check(["Glyphosate", "Paraquat"]))).toBe("Paraquat has been banned in Nigeria since 1 January 2024.");
  });

  it("names every hazardous ingredient, each once, and leaves out those on no list", () => {
    expect(verdictSentence(check(["Deltamethrin", "Pyrethrin", "Piperonyl butoxide"]))).toBe("Deltamethrin and pyrethrins are on the PAN list of highly hazardous pesticides.");
    expect(verdictSentence(check(["Malathion", "Glyphosate", "Malathion"]))).toBe("Malathion and glyphosate are on the PAN list of highly hazardous pesticides.");
    expect(verdictSentence(check(["Glyphosate", "Malathion", "Deltamethrin"]))).toBe("Glyphosate, malathion and deltamethrin are on the PAN list of highly hazardous pesticides.");
  });

  it("adds a clause for an ingredient that is hazardous only by its WHO class", () => {
    const verdict = check(["Glyphosate"]);
    const whoOnly = { ...verdict.ingredients[0], id: "w", name: "Example toxicant", matchedAs: null, pan: { listed: false, criteria: [], source: "https://example.org" }, who: { class: "Ib" as const, meaning: "Highly hazardous", source: "https://example.org" } };
    expect(verdictSentence({ ...verdict, ingredients: [...verdict.ingredients, whoOnly] })).toBe("Glyphosate is on the PAN list of highly hazardous pesticides, and example toxicant is on the WHO list of class Ib pesticides.");
  });

  it("keeps an abbreviation in capitals inside the sentence", () => {
    const verdict = check(["Glyphosate", "Malathion"]);
    const renamed = { ...verdict, ingredients: verdict.ingredients.map((item, index) => (index === 1 ? { ...item, name: "MCPA", matchedAs: null } : item)) };
    expect(verdictSentence(renamed)).toBe("Glyphosate and MCPA are on the PAN list of highly hazardous pesticides.");
  });
});
