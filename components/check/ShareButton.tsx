"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ShareIcon } from "@/components/icons";
import { encodeSlip } from "@/lib/slip/code";
import { styles } from "@/lib/styles";
import type { SlipData } from "@/lib/types";

/**
 * Shares the slip's link through the phone's share menu, or copies it on a computer.
 * @param props The slip.
 * @returns The button, its status and the link when copying fails.
 */
export function ShareButton({ slip }: { slip: SlipData }) {
  const [copies, setCopies] = useState(0);
  const [isCopied, setIsCopied] = useState(false);
  const [failedLink, setFailedLink] = useState<string | null>(null);
  const isReduced = useReducedMotion();

  useEffect(() => {
    if (copies === 0) return;
    const timer = window.setTimeout(() => setIsCopied(false), 2160);
    return () => window.clearTimeout(timer);
  }, [copies]);

  /** Shares the link, and falls back to copying it, then to showing it. */
  const share = async () => {
    const url = `${window.location.origin}/slip/${encodeSlip(slip)}`;
    setFailedLink(null);
    if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: "Pestle inspection slip", url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setIsCopied(true);
      setCopies((count) => count + 1);
    } catch {
      setFailedLink(url);
    }
  };

  return (
    <>
      <button type="button" onClick={share} className={styles.primaryButton}><ShareIcon /> Share slip</button>
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-60 flex justify-center">
        <AnimatePresence>
          {isCopied ? (
            <motion.p
              initial={{ opacity: isReduced ? 1 : 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: isReduced ? 0 : 0.16 }}
              className="bg-ink px-5 py-3 font-body text-[16px] font-semibold text-paper"
            >
              Link copied
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
      {failedLink ? (
        <p role="alert" className={`${styles.body} basis-full`}>
          Couldn&apos;t copy. Here&apos;s the link: <a href={failedLink} className={`${styles.textLink} break-all`}>{failedLink}</a>
        </p>
      ) : null}
    </>
  );
}
