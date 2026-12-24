"use client";

import { PhotoEvidence } from "@/components/sheets/PhotoEvidence";
import { Sheet } from "@/components/sheets/Sheet";
import type { Ingredient } from "@/lib/types";

type PhotoSheetProps = { photoUrl: string; ingredient?: Ingredient; isBandShown: boolean; onClose: () => void };

/**
 * The full photo on phones, opened from the thumbnail or a ledger row.
 * @param props The photo, the selected ingredient, the band state and the close handler.
 * @returns The sheet.
 */
export function PhotoSheet({ photoUrl, ingredient, isBandShown, onClose }: PhotoSheetProps) {
  return (
    <Sheet title="Label photo" onClose={onClose}>
      <PhotoEvidence photoUrl={photoUrl} ingredient={ingredient} isBandShown={isBandShown} />
    </Sheet>
  );
}
