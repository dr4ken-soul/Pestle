"use client";

import type { ReactNode } from "react";
import { DateRail } from "@/components/docket/DateRail";
import { DocketShell } from "@/components/docket/DocketShell";
import { EvidenceTag } from "@/components/docket/EvidenceTag";
import { Ledger } from "@/components/docket/Ledger";
import { Stamp } from "@/components/docket/Stamp";
import { formatLabelDate, formatShort } from "@/lib/date";
import { EDITIONS_LINE } from "@/lib/editions";
import { styles } from "@/lib/styles";
import type { SlipData } from "@/lib/types";
import { VERDICT_NAMES, verdictSentence } from "@/lib/verdictCopy";

type DocketProps = {
  slip: SlipData;
  photoUrl?: string;
  isShared?: boolean;
  isAnimated?: boolean;
  /** Leaves out the off-axis margin, for the landing example and the phone screen. */
  isPlain?: boolean;
  isTagHidden?: boolean;
  /** Leaves the space for the stamp empty, before it lands. */
  isStampHidden?: boolean;
  selectedId?: string | null;
  isBandInRow?: boolean;
  onSelect?: (id: string) => void;
  onOpenPhoto?: () => void;
  actions?: ReactNode;
  headingLevel?: 2 | 3;
  className?: string;
};

/**
 * One labelled line of the product block.
 * @param props The label, value and optional note.
 * @returns The line.
 */
function ProductLine({ name, value, note }: { name: string; value: string; note?: string }) {
  return (
    <div className="grid grid-cols-[104px_minmax(0,1fr)] gap-x-3 py-1">
      <dt className={`${styles.label} pt-0.5`}>{name}</dt>
      <dd>
        <span className={`${styles.data} [overflow-wrap:anywhere]`}>{value}</span>
        {note ? <span className={`${styles.small} block`}>{note}</span> : null}
      </dd>
    </div>
  );
}

/**
 * The finished inspection slip: stamp, sentence, date rail, product block, ledger and list editions.
 * @param props The slip and how it is being shown.
 * @returns The docket.
 */
export function Docket({
  slip, photoUrl, isShared, isAnimated = true, isPlain, isTagHidden, isStampHidden, selectedId, isBandInRow, onSelect, onOpenPhoto, actions, headingLevel = 2, className,
}: DocketProps) {
  const { verdict } = slip;
  const Heading = `h${headingLevel}` as "h2" | "h3";
  const isTwoLines = verdict.overall !== "banned";
  const hasProduct = Boolean(slip.product || slip.nafdacNo || slip.madeOn || slip.expiresOn);
  const thumbnail = photoUrl && onOpenPhoto ? (
    <button
      type="button" onClick={onOpenPhoto} aria-label="Open the label photo"
      className="size-16 border-2 border-ink bg-paper p-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus lg:hidden"
    >
      <img src={photoUrl} alt="" className="size-full object-cover object-top" />
    </button>
  ) : null;

  return (
    <DocketShell date={slip.checkedAt} isSample={Boolean(slip.sample)} isPlain={isPlain} headerEnd={thumbnail} className={className}>
      {isTagHidden ? null : <EvidenceTag photoUrl={photoUrl} onOpen={onOpenPhoto} />}
      {isStampHidden || isShared ? null : <Stamp overall={verdict.overall} isAnimated={isAnimated} isLowered={Boolean(thumbnail)} />}
      {isShared ? (
        <p className={`${styles.small} px-6 pt-1 lg:max-w-[60%]`}>Shared result. Checked on {formatShort(slip.checkedAt)} against the list editions below.</p>
      ) : null}
      <div className={`${isShared ? "relative lg:static lg:-mt-10" : ""} px-6 pb-12 ${isTwoLines ? "pt-[172px] @min-[520px]:pt-[196px]" : "pt-[132px] @min-[520px]:pt-[148px]"} ${thumbnail ? "-mt-10" : ""} ${thumbnail ? "max-lg:mt-[-20px]" : ""} ${photoUrl && !isTagHidden ? "lg:min-h-[340px]" : ""}`}>
        {isShared && !isStampHidden ? <Stamp overall={verdict.overall} isAnimated={isAnimated} isInFlow /> : null}
        <div className="lg:max-w-[360px]">
          <Heading className={styles.label}>Verdict: {VERDICT_NAMES[verdict.overall]}</Heading>
          <p className={`${styles.bodyStrong} mt-1`}>{verdictSentence(verdict)}</p>
          {verdict.overall === "not_on_lists" ? (
            <p className={`${styles.small} mt-2`}>This does not confirm the product is registered or safe.</p>
          ) : null}
        </div>
        <DateRail verdict={verdict} madeOn={slip.madeOn} isAnimated={isAnimated} />
      </div>
      {hasProduct ? (
        <dl className="border-t-2 border-ink px-6 py-4">
          {slip.product ? <ProductLine name="Product" value={slip.product} /> : null}
          {slip.nafdacNo ? <ProductLine name="NAFDAC no." value={slip.nafdacNo} note="As read from the label, not verified." /> : null}
          {slip.madeOn ? <ProductLine name="Made" value={formatLabelDate(slip.madeOn)} /> : null}
          {slip.expiresOn ? <ProductLine name="Expires" value={formatLabelDate(slip.expiresOn)} /> : null}
        </dl>
      ) : null}
      <Ledger verdict={verdict} ingredients={slip.ingredients} selectedId={selectedId} onSelect={onSelect} isBandInRow={isBandInRow} />
      {actions ? <div className="print-hidden flex flex-wrap items-center gap-3 border-t border-rule px-6 pb-6 pt-6">{actions}</div> : null}
      <p className={`${styles.small} px-6 pb-8 ${actions ? "" : "pt-4"}`}>{EDITIONS_LINE}</p>
    </DocketShell>
  );
}
