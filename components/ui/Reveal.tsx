"use client";

import { motion, useInView, useReducedMotion, type TargetAndTransition } from "motion/react";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

type Way = "rise" | "wipe" | "lift";

const EASE = [0.16, 1, 0.3, 1] as const;
/** Each way in, as the pose it waits in, the pose it lands in and its length in seconds. Clips reach past the box so no letter is cut. */
const WAYS: Record<Way, { waiting: TargetAndTransition; landed: TargetAndTransition; seconds: number }> = {
  rise: { waiting: { opacity: 0, y: 24 }, landed: { opacity: 1, y: 0 }, seconds: 0.4 },
  wipe: { waiting: { clipPath: "inset(-10% 100% -10% -4%)" }, landed: { clipPath: "inset(-10% -4% -10% -4%)" }, seconds: 0.56 },
  lift: { waiting: { clipPath: "inset(100% -4% -10% -4%)" }, landed: { clipPath: "inset(-10% -4% -10% -4%)" }, seconds: 0.56 },
};

/**
 * Follows one element's arrival on screen. Anything already on screen, or kept for screen readers only, is left alone, and nothing is held
 * back without JavaScript or with reduced motion.
 * @param ref The element to watch.
 * @returns "still" when it should not move, "waiting" below the screen, then "landed".
 */
function useArrival(ref: RefObject<HTMLElement | null>): "still" | "waiting" | "landed" {
  const isReduced = useReducedMotion();
  const [isHeld, setIsHeld] = useState(false);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  useEffect(() => {
    if (isReduced !== false) setIsHeld(false);
    else if (ref.current) {
      const { top, width } = ref.current.getBoundingClientRect();
      setIsHeld(width > 1 && top > window.innerHeight);
    }
  }, [isReduced, ref]);
  if (!isHeld) return "still";
  return isInView ? "landed" : "waiting";
}

/**
 * Brings its content in once, the first time it is scrolled to.
 * @param props The way in, a delay in seconds for groups, and the content. `wipe` runs left to right like paint through a
 * stencil, `lift` from the foot upwards, and `rise` moves up 24 px. Set `isInline` inside a heading or a sentence.
 * @returns The content in a plain wrapper.
 */
export function Reveal({ way = "rise", delay = 0, isInline = false, className, children }: { way?: Way; delay?: number; isInline?: boolean; className?: string; children: ReactNode }) {
  const holderRef = useRef<HTMLElement>(null);
  const arrival = useArrival(holderRef);
  const { waiting, landed, seconds } = WAYS[way];
  const inner = {
    initial: false as const,
    animate: arrival === "waiting" ? waiting : landed,
    transition: arrival === "landed" ? { duration: seconds, delay, ease: EASE } : { duration: 0 },
    "data-reveal": arrival,
    children,
  };
  return isInline
    ? <span ref={holderRef} className={`block ${className ?? ""}`}><motion.span {...inner} className="block" /></span>
    : <div ref={holderRef as RefObject<HTMLDivElement | null>} className={className}><motion.div {...inner} /></div>;
}
