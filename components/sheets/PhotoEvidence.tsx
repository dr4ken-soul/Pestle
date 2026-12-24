"use client";

import { motion, useReducedMotion } from "motion/react";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import { MinusIcon, PlusIcon } from "@/components/icons";
import { styles } from "@/lib/styles";
import { cn } from "@/lib/utils";
import type { Ingredient } from "@/lib/types";

type PhotoEvidenceProps = { photoUrl: string; ingredient?: Ingredient; isBandShown: boolean };

/**
 * The label photo with zoom controls and the text the selected ingredient was read from.
 * The band lies over the photo only when the model gave a text location. Otherwise it marks the text.
 * @param props The photo, the selected ingredient and whether the band has left its row.
 * @returns The evidence pane.
 */
export function PhotoEvidence({ photoUrl, ingredient, isBandShown }: PhotoEvidenceProps) {
  const isReduced = useReducedMotion();
  const region = ingredient?.region;
  const band = (
    <motion.span
      layoutId={isReduced ? undefined : "evidence-band"} aria-hidden="true"
      transition={{ duration: isReduced ? 0 : 0.28, ease: [0.65, 0, 0.35, 1] }}
      className="block h-0.5 w-full bg-focus"
    />
  );
  return (
    <div className="flex flex-col gap-3 pt-2">
      {ingredient ? (
        <div className="self-start">
          <p className={styles.bodyStrong}>
            {ingredient.sourceText ? `Read as: "${ingredient.sourceText}"` : ingredient.name}
          </p>
          {isBandShown && !region && ingredient.sourceText ? band : null}
        </div>
      ) : null}
      <TransformWrapper minScale={1} maxScale={6} doubleClick={{ mode: "toggle" }}>
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            <div data-owns-gestures className="touch-none overflow-hidden border-2 border-ink bg-paper-2">
              <TransformComponent wrapperStyle={{ width: "100%" }} contentStyle={{ width: "100%", justifyContent: "center" }}>
                <div className="relative">
                  <img src={photoUrl} alt="The label photo you are checking" className="block max-h-[52dvh] w-auto max-w-full" />
                  {isBandShown && region ? (
                    <span
                      className="absolute"
                      style={{ left: `${region.x * 100}%`, top: `${(region.y + region.height) * 100}%`, width: `${region.width * 100}%` }}
                    >
                      {band}
                    </span>
                  ) : null}
                </div>
              </TransformComponent>
            </div>
            <div className="flex gap-2">
              <button type="button" aria-label="Zoom in" onClick={() => zoomIn()} className={`${styles.iconButton} border-2 border-ink`}><PlusIcon /></button>
              <button type="button" aria-label="Zoom out" onClick={() => zoomOut()} className={`${styles.iconButton} border-2 border-ink`}><MinusIcon /></button>
              <button type="button" aria-label="Reset zoom" onClick={() => resetTransform()} className={cn(styles.secondaryButton, "h-11")}>Reset</button>
            </div>
          </>
        )}
      </TransformWrapper>
    </div>
  );
}
