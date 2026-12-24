"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { RefractedText } from "@/components/reactdrops/refracted-text";
import { styles } from "@/lib/styles";

const WORDS = ["Know", "what", "you", "spray", "before", "you", "pay"];
const SESSION_KEY = "pestle-headline-pass";
const PASS_MS = 4200;
/** The canvas draws the ink of n letters inside n × 394 units with 30 to spare at each side, and 278 of 318 units high. */
const UNIT = 394;
const SIDE = 30;
const INK_HEIGHT = 278;
const TOP = 20;

type Line = { text: string; left: number; top: number; width: number };
type Drawing = { lines: Line[]; fontFamily: string; size: number };

/**
 * Works out where each line of the headline is, so the glass lettering lands exactly on the real letters.
 * @param heading The headline.
 * @returns The lines and the resolved font, or null before the font can be measured.
 */
function measureLines(heading: HTMLElement): Drawing | null {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return null;
  const style = getComputedStyle(heading);
  const size = Number.parseFloat(style.fontSize);
  context.font = `800 ${size}px ${style.fontFamily}`;
  context.letterSpacing = style.letterSpacing;
  const box = heading.getBoundingClientRect();
  const capHeight = context.measureText("H").actualBoundingBoxAscent;
  const { fontBoundingBoxAscent, fontBoundingBoxDescent } = context.measureText("H");
  const lines: { text: string; rect: DOMRect }[] = [];
  heading.querySelectorAll<HTMLElement>("[data-word]").forEach((word) => {
    const rect = word.getBoundingClientRect();
    const text = (word.textContent ?? "").toUpperCase();
    const last = lines[lines.length - 1];
    if (last && Math.abs(last.rect.top - rect.top) < size / 2) last.text += ` ${text}`;
    else lines.push({ text, rect });
  });
  return {
    fontFamily: style.fontFamily,
    size,
    lines: lines.map(({ text, rect }) => {
      const run = context.measureText(text);
      const inkWidth = run.actualBoundingBoxLeft + run.actualBoundingBoxRight;
      const virtual = text.length * UNIT;
      const width = (inkWidth * virtual) / (virtual - SIDE * 2);
      const baseline = rect.top - box.top + (rect.height + fontBoundingBoxAscent - fontBoundingBoxDescent) / 2;
      return {
        text,
        width,
        left: rect.left - box.left - run.actualBoundingBoxLeft - (width * SIDE) / virtual,
        top: baseline - capHeight - (capHeight * TOP) / INK_HEIGHT,
      };
    }),
  };
}

/**
 * The hero headline. One pass of refracted light crosses it on the first view of a session, then the glass holds still.
 * The real words stay underneath as selectable text, and they are all that shows on slow devices or without WebGL2.
 * @returns The headline.
 */
export function HeroHeadline() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [drawing, setDrawing] = useState<Drawing | null>(null);
  const [mode, setMode] = useState<"plain" | "pass" | "held">("plain");
  const isReduced = useReducedMotion();

  useEffect(() => {
    const heading = headingRef.current;
    if (!heading || isReduced === null) return;
    const isSlow = navigator.hardwareConcurrency <= 4;
    if (isSlow || !document.createElement("canvas").getContext("webgl2")) return;
    let isGone = false;
    let timer = 0;
    let hasSeenPass = Boolean(isReduced);
    try {
      hasSeenPass ||= sessionStorage.getItem(SESSION_KEY) === "1";
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Private browsing can refuse storage. The pass then plays once per page view.
    }
    /** Finds the letters again, after the font arrives or the width changes. */
    const measure = () => { if (!isGone) setDrawing(measureLines(heading)); };
    document.fonts.load(`800 144px ${getComputedStyle(heading).fontFamily}`).then(() => {
      if (isGone) return;
      measure();
      setMode(hasSeenPass ? "held" : "pass");
      if (!hasSeenPass) timer = window.setTimeout(() => setMode("held"), PASS_MS);
    }, () => {});
    const observer = new ResizeObserver(measure);
    observer.observe(heading);
    return () => {
      isGone = true;
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [isReduced]);

  const isDrawn = mode !== "plain" && drawing !== null;
  return (
    <h1
      ref={headingRef} data-headline={isDrawn ? mode : "plain"}
      className={`${styles.heroHeadline} relative max-w-[10ch] ${isDrawn ? "text-transparent selection:bg-focus selection:text-paper" : "text-ink"}`}
    >
      {WORDS.map((word, index) => <span key={index}><span data-word="">{word}</span>{index < WORDS.length - 1 ? " " : ""}</span>)}
      {isDrawn ? drawing.lines.map((line) => (
        <RefractedText
          key={line.text} text={line.text} decorative theme="light" topColor="#1A1712" bottomColor="#1A1712" reveal={false}
          animateBeam={mode === "pass"} openingDuration={PASS_MS / 1000} fontFamily={drawing.fontFamily} fontWeight={800} letterSpacing="-3.42px"
          extraBold={0} cornerRounding={0} fontHeight={100}
          style={{ position: "absolute", pointerEvents: "none", left: line.left, top: line.top, width: line.width, maxWidth: "none" }}
        />
      )) : null}
    </h1>
  );
}
