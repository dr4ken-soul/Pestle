import type { Sample } from "@/lib/samples";
import { styles } from "@/lib/styles";

/**
 * The face of a sample card: a small tagged docket with the label on it.
 * @param props The sample.
 * @returns The card's content, to be placed inside a button.
 */
export function SampleCardFace({ sample }: { sample: Sample }) {
  return (
    <span className="flex h-[180px] w-[140px] flex-col border-2 border-ink bg-paper p-1 text-left">
      <img src={sample.image} alt="" width={132} height={96} loading="lazy" draggable={false} className="h-24 w-full bg-paper-2 object-cover object-top" />
      <span className="mt-1 px-1 font-body text-[13px] font-semibold leading-[1.2] text-ink">{sample.name}</span>
      <span className={`${styles.small} mt-auto px-1 pb-0.5 text-[11px] leading-[1.25]`}>{sample.note}</span>
    </span>
  );
}
