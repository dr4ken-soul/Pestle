"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { useScrollMotion } from "@/lib/hooks/useScrollMotion";
import { styles } from "@/lib/styles";

const LETTERS = ["P", "E", "S", "T", "L", "E"];

/**
 * One letter, rising into place as the end of the page comes up.
 * @param props The letter, its place in the word, how far the word has come, and whether it may move.
 * @returns The letter.
 */
function Letter({ letter, index, progress, canMove }: { letter: string; index: number; progress: MotionValue<number>; canMove: boolean }) {
  const start = index * 0.08;
  const y = useTransform(progress, [start, start + 0.6], ["85%", "0%"]);
  return <motion.span style={canMove ? { y } : undefined} className="inline-block">{letter}</motion.span>;
}

/**
 * The big stencil wordmark. Its letters rise one after another with the scroll, and sink again on the way back up.
 * @returns The decorative wordmark.
 */
export function FooterWordmark() {
  const wordRef = useRef<HTMLParagraphElement>(null);
  const canMove = useScrollMotion();
  const { scrollYProgress } = useScroll({ target: wordRef, offset: ["start end", "end end"] });
  return (
    <p ref={wordRef} aria-hidden="true" className={`${styles.footerWordmark} -mb-[0.12em] mt-12 select-none text-center`}>
      {LETTERS.map((letter, index) => <Letter key={index} letter={letter} index={index} progress={scrollYProgress} canMove={canMove} />)}
    </p>
  );
}
