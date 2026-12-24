"use client";

import Link from "next/link";
import { use, useMemo } from "react";
import { Docket } from "@/components/docket/Docket";
import { decodeSlip } from "@/lib/slip/code";
import { styles } from "@/lib/styles";

/**
 * Decodes a shared slip in the browser and shows its results.
 * @param props The route parameters.
 * @returns The slip, or a clear message when the link is damaged.
 */
export function SharedSlip({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const slip = useMemo(() => decodeSlip(decodeURIComponent(code)), [code]);
  const checkLink = <Link href="/check" className={styles.primaryButton}>Check a label</Link>;
  if (!slip) {
    return (
      <div className="mx-auto flex max-w-[560px] flex-col items-start gap-6">
        <h1 className={styles.screenTitle}>This slip link is broken.</h1>
        {checkLink}
      </div>
    );
  }
  return (
    <>
      <h1 className="sr-only">Shared inspection slip</h1>
      <Docket slip={slip} isShared isAnimated={false} actions={checkLink} />
    </>
  );
}
