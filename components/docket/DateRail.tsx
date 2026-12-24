"use client";

import { motion, useReducedMotion } from "motion/react";
import { formatLabelDate, formatShort } from "@/lib/date";
import { decidingBan } from "@/lib/rules/outcome";
import { styles } from "@/lib/styles";
import type { Verdict } from "@/lib/types";

const GAP = 60;

/**
 * Shows the manufacture date against the ban date on a vertical rule. It is evidence only and never changes the verdict.
 * @param props The verdict, the date as read, and whether the marker should slide into place.
 * @returns The rail, or nothing when no manufacture date was read.
 */
export function DateRail({ verdict, madeOn, isAnimated = true }: { verdict: Verdict; madeOn?: string; isAnimated?: boolean }) {
  const isStill = useReducedMotion() || !isAnimated;
  if (!madeOn) return null;
  const ban = decidingBan(verdict.ingredients);
  const isBefore = verdict.madeAfterBan === false;
  const madeMarker = (
    <motion.li
      key="made"
      initial={isStill || !ban ? false : { y: isBefore ? GAP : -GAP }}
      animate={{ y: 0 }}
      transition={isStill ? { duration: 0 } : { duration: 0.4, ease: [0.65, 0, 0.35, 1], delay: 0.5 }}
      className="relative flex min-h-[44px] flex-col pl-5 before:absolute before:left-0 before:top-[9px] before:h-0.5 before:w-3 before:bg-ink"
    >
      <span className={styles.data}>Made {formatLabelDate(madeOn)}</span>
      {verdict.madeAfterBan ? <span className="font-body text-[14px] font-semibold leading-[1.5] text-banned">Made after the ban</span> : null}
    </motion.li>
  );
  const banMarker = ban ? (
    <li key="ban" className="relative min-h-[44px] pl-5 before:absolute before:left-0 before:top-[9px] before:h-0.5 before:w-3 before:bg-banned">
      <span className={`${styles.data} bg-paper`}>Banned from {formatShort(ban.nafdac.from)}</span>
    </li>
  ) : null;
  return (
    <ol
      aria-label="Dates"
      className="relative mt-6 flex w-fit flex-col gap-4 before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-ink"
    >
      {isBefore ? [madeMarker, banMarker] : [banMarker, madeMarker]}
    </ol>
  );
}
