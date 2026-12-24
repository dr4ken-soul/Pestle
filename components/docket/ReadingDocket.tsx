import { DocketShell } from "@/components/docket/DocketShell";
import { CheckIcon } from "@/components/icons";
import { styles } from "@/lib/styles";

/** What has been read so far. A null value means the field has not arrived. */
export type ReadingLines = {
  product: string | null;
  ingredients: string[];
  nafdacNo: string | null;
  madeOn: string | null;
};

/**
 * One line of the docket: a shimmer until its field arrives, then the value with a tick.
 * @param props The line's name and values.
 * @returns The line.
 */
function Line({ name, values }: { name: string; values: string[] }) {
  const isFilled = values.length > 0;
  return (
    <div className={styles.ledgerRow} data-filled={isFilled}>
      <dt className={`${styles.label} col-span-2`}>{name}</dt>
      <dd className="min-w-0">
        {isFilled ? (
          values.map((value) => <span key={value} className={`${styles.bodyStrong} line-in block [overflow-wrap:anywhere]`}>{value}</span>)
        ) : (
          <span
            aria-hidden="true"
            className="my-1 block h-4 w-4/5 animate-[shimmer_1.4s_linear_infinite] rounded-[2px] bg-gradient-to-r from-paper-2 via-paper to-paper-2 bg-[length:200%_100%] motion-reduce:animate-none motion-reduce:bg-paper-2 motion-reduce:bg-none"
          />
        )}
      </dd>
      {isFilled ? <CheckIcon className="line-in mt-1.5 size-3 text-ink" /> : null}
    </div>
  );
}

/**
 * The empty docket that fills line by line as the server reads the label.
 * @param props The date, the lines and whether the photo is a sample.
 * @returns The docket.
 */
export function ReadingDocket({ date, lines, isSample, isPlain }: { date: string; lines: ReadingLines; isSample?: boolean; isPlain?: boolean }) {
  return (
    <DocketShell date={date} isSample={isSample} isPlain={isPlain}>
      <dl className="px-6 pb-10 pt-6">
        <Line name="Product name" values={lines.product ? [lines.product] : []} />
        <Line name="Active ingredients" values={lines.ingredients} />
        <Line name="NAFDAC no." values={lines.nafdacNo ? [lines.nafdacNo] : []} />
        <Line name="Manufacture date" values={lines.madeOn ? [lines.madeOn] : []} />
      </dl>
    </DocketShell>
  );
}
