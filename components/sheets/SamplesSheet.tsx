"use client";

import { SampleCardFace } from "@/components/sheets/SampleCard";
import { Sheet } from "@/components/sheets/Sheet";
import { COMMONS_FILE_PAGE, SAMPLES, type Sample } from "@/lib/samples";
import { styles } from "@/lib/styles";

/**
 * Lets the user try the checker without a product in hand.
 * @param props The close and pick handlers.
 * @returns The sheet.
 */
export function SamplesSheet({ onClose, onPick }: { onClose: () => void; onPick: (sample: Sample) => void }) {
  return (
    <Sheet title="Sample labels" onClose={onClose}>
      <p className={`${styles.small} mt-1`}>Samples made for this demo are not real products. One real photo is included.</p>
      <ul className="mt-4 flex flex-wrap gap-3">
        {SAMPLES.map((sample) => (
          <li key={sample.id}>
            <button
              type="button" onClick={() => onPick(sample)}
              className="block transition-colors duration-100 hover:bg-paper-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <SampleCardFace sample={sample} />
            </button>
          </li>
        ))}
      </ul>
      <p className={`${styles.small} mt-4`}>
        Real photo by Lordcolus, 29 August 2011,{" "}
        <a href={COMMONS_FILE_PAGE} target="_blank" rel="noreferrer" className="underline underline-offset-4">CC BY 2.0 via Wikimedia Commons</a>.
      </p>
    </Sheet>
  );
}
