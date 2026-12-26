"use client";

import { motion, useReducedMotion } from "motion/react";
import { BannedGlyph, ClearGlyph, HazardGlyph } from "@/components/icons";
import type { Overall } from "@/lib/types";
import { STAMP_WORDS } from "@/lib/verdictCopy";

const TONES: Record<Overall, string> = {
  banned: "border-banned text-banned",
  highly_hazardous: "border-hazard text-hazard",
  not_on_lists: "border-clear text-clear",
};

const GLYPHS = { banned: BannedGlyph, highly_hazardous: HazardGlyph, not_on_lists: ClearGlyph };

/**
 * The verdict stamp: the signature of the slip. It crosses the docket's right edge, and sits inside it on narrow phones.
 * It follows the docket's own width, so it is also right on the small screen of the 3D phone.
 * @param props The outcome, whether the stamp should land with its beat, whether it sits lower to clear the photo in the header,
 * and whether, below the desktop width, it hangs from the block under the shared-result note instead of from the top of the slip.
 * @returns The stamp. Assistive technology reads the heading and sentence beside it instead.
 */
export function Stamp({ overall, isAnimated = true, isLowered, isInFlow }: { overall: Overall; isAnimated?: boolean; isLowered?: boolean; isInFlow?: boolean }) {
  const isStill = useReducedMotion() || !isAnimated;
  const Glyph = GLYPHS[overall];
  return (
    <motion.div
      aria-hidden="true"
      data-stamp={overall}
      initial={isStill ? false : { scale: 1.15, rotate: -8, opacity: 0 }}
      animate={{ scale: 1, rotate: -4, opacity: 1 }}
      transition={isStill ? { duration: 0 } : { duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={`pointer-events-none absolute right-3 z-20 ${isInFlow ? "top-9 lg:top-[88px]" : isLowered ? "top-[108px] lg:top-[88px]" : "top-[88px]"} @min-[341px]:right-[-12px] @min-[520px]:right-[-28px] ${TONES[overall]}`}
    >
      <motion.div
        initial={isStill ? false : { opacity: 0.6 }}
        animate={{ opacity: 1 }}
        transition={isStill ? { duration: 0 } : { duration: 0.12, delay: 0.18 }}
        className="stamp-ink flex items-center gap-2 border-[5px] border-current px-4 py-2 font-stamp text-[36px] font-black uppercase leading-[0.9] tracking-[0.02em] @min-[341px]:text-[40px] @min-[520px]:text-[52px]"
      >
        <Glyph size={24} className="size-[0.8em] shrink-0" />
        <span className="w-min">{STAMP_WORDS[overall].replace("NOT ON THE LISTS", "NOT\u00a0ON THE\u00a0LISTS")}</span>
      </motion.div>
    </motion.div>
  );
}
