"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import Link from "next/link";
import { formatShort } from "@/lib/date";
import { styles } from "@/lib/styles";
import type { Ingredient, IngredientVerdict, Verdict } from "@/lib/types";

const CHIP_TONES = {
  banned: "border-banned text-banned",
  hazard: "border-hazard text-hazard",
  plain: "border-ink/40 text-ink-soft",
};

/**
 * A ruled status chip. Its colour always repeats what its words say.
 * @param props The tone and words.
 * @returns The chip.
 */
function Chip({ tone, children }: { tone: keyof typeof CHIP_TONES; children: ReactNode }) {
  return <span className={`border px-2 py-0.5 font-body text-[14px] font-semibold leading-[1.5] ${CHIP_TONES[tone]}`}>{children}</span>;
}

/**
 * Lists the status of one ingredient on each of the three lists, with a link to each source.
 * @param props The checked ingredient.
 * @returns The chips, CAS number and source links.
 */
function Status({ item }: { item: IngredientVerdict }) {
  const { nafdac, pan, who } = item;
  if (!nafdac || !pan || !who) {
    return (
      <p className={styles.small}>
        We couldn&apos;t match this name to any list. <Link href="/sources" className={`${styles.textLink} inline-block py-1`}>Source</Link>
      </p>
    );
  }
  const isWhoSevere = who.class === "Ia" || who.class === "Ib";
  const sources = [
    { name: "NAFDAC", href: nafdac.source },
    { name: "PAN", href: pan.source },
    { name: "WHO", href: who.source },
  ];
  return (
    <>
      {item.matchedAs ? <p className={styles.small}>Matched as {item.matchedAs}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Chip tone={nafdac.banned ? "banned" : "plain"}>
          {nafdac.banned && nafdac.from ? `NAFDAC: banned from ${formatShort(nafdac.from)}` : "NAFDAC: not on the ban list"}
        </Chip>
        <Chip tone={pan.listed ? "hazard" : "plain"}>{pan.listed ? "PAN: highly hazardous" : "PAN: not on the list"}</Chip>
        <Chip tone={isWhoSevere ? "hazard" : "plain"}>{who.class ? `Class ${who.class}: ${who.meaning}` : "WHO: not in the 2019 tables"}</Chip>
      </div>
      {pan.listed && pan.criteria.length > 0 ? <p className={styles.small}>PAN criteria: {pan.criteria.join("; ")}</p> : null}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {item.cas ? <span className={styles.data}>CAS {item.cas}</span> : null}
        {sources.map((source) => (
          <a key={source.name} href={source.href} target="_blank" rel="noreferrer" className={`${styles.textLink} inline-flex min-h-11 items-center text-[15px]`}>
            Source: {source.name}
          </a>
        ))}
      </div>
    </>
  );
}

type LedgerProps = {
  verdict: Verdict;
  ingredients: Ingredient[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  /** Shows the highlight band in the selected row, before it travels to the photo. */
  isBandInRow?: boolean;
};

/**
 * The evidence ledger: one ruled row for each ingredient. A row can be selected to show where it was read in the photo.
 * @param props The verdict, the confirmed ingredients and the selection.
 * @returns The ledger.
 */
export function Ledger({ verdict, ingredients, selectedId, onSelect, isBandInRow }: LedgerProps) {
  const isReduced = useReducedMotion();
  return (
    <ul className="border-t-2 border-ink px-6" aria-label="Active ingredients">
      {verdict.ingredients.map((item) => {
        const ingredient = ingredients.find((entry) => entry.id === item.id);
        const isSelected = selectedId === item.id;
        const heading = (
          <>
            <span className={styles.bodyStrong}>{item.name}</span>
            <span className={`${styles.data} text-right`}>{ingredient?.amount ?? ""}</span>
          </>
        );
        return (
          <li key={item.id} className={`-mx-6 border-b border-rule px-6 last:border-b-0 ${isSelected ? "bg-paper-2" : ""}`}>
            {onSelect ? (
              <button
                type="button" aria-pressed={isSelected} onClick={() => onSelect(item.id)}
                className="relative grid min-h-11 w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 pt-3 text-left focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                {heading}
                {isSelected && isBandInRow ? (
                  <motion.span
                    layoutId={isReduced ? undefined : "evidence-band"} aria-hidden="true"
                    transition={{ duration: 0.28, ease: [0.65, 0, 0.35, 1] }}
                    className="absolute bottom-0 left-0 h-0.5 w-24 bg-focus"
                  />
                ) : null}
              </button>
            ) : (
              <div className="grid min-h-11 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 pt-3">{heading}</div>
            )}
            <div className="flex flex-col gap-2 pb-3 pt-1"><Status item={item} /></div>
          </li>
        );
      })}
    </ul>
  );
}
