"use client";

import { ConfirmForm } from "@/components/check/ConfirmForm";
import { Docket } from "@/components/docket/Docket";
import { ReadingDocket } from "@/components/docket/ReadingDocket";
import { AppBar } from "@/components/ui/AppBar";
import type { SlipData } from "@/lib/types";

/** Does nothing. The phone's screen is for show and takes no input. */
const ignore = () => {};

const STEP_NAMES = ["Reading the label", "Confirm ingredients", "Your slip"];

/**
 * The real app screens for one step, drawn at phone size inside the 3D phone, below its camera.
 * @param props The step, the example slip and its photo, and whether the stamp should land.
 * @returns The screen.
 */
export function PhoneScreen({ step, slip, photoUrl, isStamped }: { step: 0 | 1 | 2; slip: SlipData; photoUrl: string; isStamped: boolean }) {
  return (
    <div className="h-full overflow-hidden bg-paper-2 text-ink">
      <div className="h-9 bg-paper" />
      <AppBar stepName={STEP_NAMES[step]} onBack={ignore} />
      <div className="px-4 pt-5">
        {step === 0 ? (
          <>
            <img src={photoUrl} alt="" className="mb-5 h-60 w-full object-contain" />
            <ReadingDocket isPlain date={slip.checkedAt} isSample={Boolean(slip.sample)} lines={{ product: slip.product ?? null, ingredients: slip.ingredients.map((item) => item.name), nafdacNo: null, madeOn: null }} />
          </>
        ) : null}
        {step === 1 ? (
          <ConfirmForm ingredients={slip.ingredients} onChange={ignore} onAdd={ignore} onRetake={ignore} onSubmit={ignore} />
        ) : null}
        {step === 2 ? <Docket key={String(isStamped)} slip={slip} photoUrl={photoUrl} isPlain isTagHidden isAnimated={isStamped} isStampHidden={!isStamped} headingLevel={3} /> : null}
      </div>
    </div>
  );
}
