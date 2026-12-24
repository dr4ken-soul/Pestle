"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ShareButton } from "@/components/check/ShareButton";
import { Docket } from "@/components/docket/Docket";
import { CloseIcon } from "@/components/icons";
import { PhotoEvidence } from "@/components/sheets/PhotoEvidence";
import { PhotoSheet } from "@/components/sheets/PhotoSheet";
import { useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { styles } from "@/lib/styles";
import type { SlipData } from "@/lib/types";

/** Time the photo sheet takes to open before the highlight sets off. */
const SHEET_MS = 240;

/**
 * The finished slip with its evidence. One value, the selected ingredient, drives the row, the highlight and the photo.
 * @param props The slip, the photo and the action that starts again.
 * @returns The slip screen.
 */
export function SlipView({ slip, photoUrl, isAnimated, onCheckAnother }: { slip: SlipData; photoUrl?: string; isAnimated: boolean; onCheckAnother: () => void }) {
  const [selectedIngredientId, setSelectedIngredientId] = useState<string | null>(null);
  const [isPhotoOpen, setIsPhotoOpen] = useState(false);
  const [isBandInRow, setIsBandInRow] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const isReduced = useReducedMotion();
  const timer = useRef(0);
  const selected = slip.ingredients.find((ingredient) => ingredient.id === selectedIngredientId);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  /** Closes the photo and calls the highlight back. */
  const closePhoto = useCallback(() => {
    window.clearTimeout(timer.current);
    setIsPhotoOpen(false);
    setIsBandInRow(false);
  }, []);

  /**
   * Selects a row and sends the highlight to the photo. With the photo already open it travels from where it is.
   * @param id The ingredient.
   */
  const select = (id: string) => {
    setSelectedIngredientId(id);
    if (!photoUrl || isPhotoOpen) return;
    setIsBandInRow(true);
    setIsPhotoOpen(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setIsBandInRow(false), isReduced ? 0 : isDesktop ? 32 : SHEET_MS);
  };

  const actions = (
    <>
      <ShareButton slip={slip} />
      <button type="button" onClick={onCheckAnother} className={styles.secondaryButton}>Check another</button>
      <Link href="/sources" className={`${styles.textLink} inline-flex min-h-11 items-center px-1`}>See sources</Link>
    </>
  );

  return (
    <>
      <h1 className="sr-only">Your slip</h1>
      <Docket
        slip={slip} photoUrl={photoUrl} isAnimated={isAnimated} actions={actions}
        isTagHidden={isPhotoOpen && isDesktop} selectedId={selectedIngredientId} isBandInRow={isBandInRow}
        onSelect={select} onOpenPhoto={() => setIsPhotoOpen(true)}
      />
      {photoUrl && isDesktop && isPhotoOpen ? (
        <motion.aside
          aria-label="Label photo" initial={{ opacity: isReduced ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: isReduced ? 0 : 0.16 }}
          className="print-hidden fixed right-8 top-24 z-10 w-[min(380px,calc(92vw-640px))] border-2 border-ink bg-paper p-3"
        >
          <div className="flex items-center justify-between">
            <h2 className={styles.label}>Label photo</h2>
            <button type="button" aria-label="Close" onClick={closePhoto} className={styles.iconButton}><CloseIcon /></button>
          </div>
          <PhotoEvidence photoUrl={photoUrl} ingredient={selected} isBandShown={!isBandInRow} />
        </motion.aside>
      ) : null}
      <AnimatePresence>
        {photoUrl && !isDesktop && isPhotoOpen ? (
          <PhotoSheet photoUrl={photoUrl} ingredient={selected} isBandShown={!isBandInRow} onClose={closePhoto} />
        ) : null}
      </AnimatePresence>
    </>
  );
}
