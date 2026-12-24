import nafdacJson from "@/data/nafdac-bans.json";
import panJson from "@/data/pan-hhp-2024.json";
import whoJson from "@/data/who-2019.json";
import aliasesJson from "@/data/aliases.json";
import { compactName, normaliseName, stripSalt } from "@/lib/rules/match";
import type { WhoClass } from "@/lib/types";

/** Every list row must carry these three fields. A row without them fails the tests. */
export type Sourced = { source_url: string; edition: string; retrieved_on: string };
export type NafdacRow = Sourced & { name: string; from: string; note?: string };
export type PanRow = Sourced & { row: number; name: string; names: string[]; cas: string | null; criteria: string[] };
export type WhoRow = Sourced & { name: string; class: WhoClass; cas: string | null; table: number; page: number };

export type Lists = {
  nafdac: Map<string, NafdacRow>;
  pan: Map<string, PanRow>;
  who: Map<string, WhoRow>;
  aliases: Map<string, string>;
  /** Every normalised name, for close matching. */
  known: string[];
  /** Normalised name mapped to the name as the list prints it. */
  display: Map<string, string>;
  listPages: { nafdac: string; pan: string; who: string };
};

/**
 * Indexes list rows by every normalised form of their names. An exact name always wins over a shortened one.
 * @param rows The list rows.
 * @param namesOf Gives the names a row goes by.
 * @returns A lookup from normalised name to row.
 */
function indexRows<Row>(rows: Row[], namesOf: (row: Row) => string[]): Map<string, Row> {
  const index = new Map<string, Row>();
  for (const row of rows) {
    for (const name of namesOf(row)) {
      const key = normaliseName(name);
      if (key && !index.has(key)) index.set(key, row);
    }
  }
  for (const row of rows) {
    for (const name of namesOf(row)) {
      const base = stripSalt(normaliseName(name));
      if (base && !index.has(base)) index.set(base, row);
    }
  }
  return index;
}

/**
 * Builds the lookup tables from the bundled JSON.
 * @returns The indexed lists.
 */
function buildLists(): Lists {
  const nafdacRows = nafdacJson.rows as NafdacRow[];
  const panRows = panJson.rows as PanRow[];
  const whoRows = whoJson.rows as WhoRow[];
  const nafdac = indexRows(nafdacRows, (row) => [row.name]);
  const pan = indexRows(panRows, (row) => row.names);
  const who = indexRows(whoRows, (row) => [row.name]);
  const aliases = new Map(
    Object.entries(aliasesJson.aliases as Record<string, string>).map(([variant, name]) => [compactName(normaliseName(variant)), normaliseName(name)]),
  );
  const display = new Map<string, string>();
  for (const row of [...nafdacRows, ...whoRows]) {
    const key = normaliseName(row.name);
    if (!display.has(key)) display.set(key, row.name);
  }
  for (const row of panRows) {
    for (const name of row.names) {
      const key = normaliseName(name);
      if (!display.has(key)) display.set(key, name);
    }
  }
  const known = [...new Set([...nafdac.keys(), ...pan.keys(), ...who.keys()])];
  return {
    nafdac, pan, who, aliases, known, display,
    listPages: { nafdac: nafdacJson.list_url, pan: panJson.list_url, who: whoJson.list_url },
  };
}

export const bundledLists: Lists = buildLists();
