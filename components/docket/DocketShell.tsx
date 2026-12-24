import type { ReactNode } from "react";
import { formatShort } from "@/lib/date";
import { styles } from "@/lib/styles";

type DocketShellProps = {
  date: string;
  isSample?: boolean;
  isPlain?: boolean;
  headerEnd?: ReactNode;
  children: ReactNode;
  className?: string;
};

/**
 * The paper every docket state is printed on. The perforation masks a layer behind the content,
 * so the stamp and the evidence tag can cross the edge without being cut.
 * @param props The date, sample mark, header extras and content.
 * @returns The docket.
 */
export function DocketShell({ date, isSample, isPlain, headerEnd, children, className }: DocketShellProps) {
  return (
    <article className={`print-docket @container relative z-10 mx-auto w-full max-w-[560px] text-ink ${isPlain ? "" : "lg:ml-[8%]"} ${className ?? ""}`}>
      <div aria-hidden="true" className="absolute inset-0 -z-10 lg:drop-shadow-[0_18px_20px_rgb(26_23_18/0.22)]">
        <div className="perforated size-full bg-paper" />
      </div>
      <header className="flex items-start justify-between gap-4 px-6 pt-8">
        <p className={`${styles.label} flex flex-wrap items-center gap-x-2 gap-y-1`}>
          Inspection slip
          {isSample ? <span className="border border-ink-muted px-1.5">Sample</span> : null}
        </p>
        <div className="flex items-start gap-3">
          <time dateTime={date} className={`${styles.data} whitespace-nowrap`}>{formatShort(date)}</time>
          {headerEnd}
        </div>
      </header>
      {children}
    </article>
  );
}
