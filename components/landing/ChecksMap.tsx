"use client";

import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { useScrollMotion } from "@/lib/hooks/useScrollMotion";

const LINE = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "square", strokeLinejoin: "miter" } as const;
const WIDTH = 1136;
/** How much of the map must be drawn before the verdict lands on it. */
const VERDICT_AT = 0.94;

/**
 * One stencil-lettered drum of the capability map.
 * @param props The drum's position and lettering.
 * @returns The drum.
 */
function Drum({ x, y, mark }: { x: number; y: number; mark: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 16V168C0 176.8 40.3 184 90 184S180 176.8 180 168V16" fill="var(--color-paper)" stroke="none" />
      <ellipse cx="90" cy="16" rx="90" ry="16" fill="var(--color-paper)" stroke="none" />
      <g {...LINE}>
        <ellipse cx="90" cy="16" rx="90" ry="16" />
        <path d="M0 16V168C0 176.8 40.3 184 90 184S180 176.8 180 168V16" />
        <path d="M0 60C0 68.8 40.3 76 90 76S180 68.8 180 60M0 124C0 132.8 40.3 140 90 140S180 132.8 180 124" />
      </g>
      <text x="90" y="122" textAnchor="middle" className="fill-ink font-stamp text-[44px] font-black">{mark}</text>
    </g>
  );
}

/**
 * The map on wide screens: a label feeds three drums, and the drums feed one stamped verdict. Scrolling draws the lines from
 * the label to the verdict, and the verdict is stamped when they reach it.
 * @param props The lettering of the three drums.
 * @returns A decorative SVG. The list beside it carries the same content.
 */
export function ChecksMap({ marks }: { marks: string[] }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const canMove = useScrollMotion();
  const [isReached, setIsReached] = useState(false);
  const { scrollYProgress } = useScroll({ target: mapRef, offset: ["start 0.8", "end 0.9"] });
  const drawn = useTransform(scrollYProgress, [0, 1], [0, WIDTH]);
  useMotionValueEvent(scrollYProgress, "change", (progress) => setIsReached(progress >= VERDICT_AT));
  const isLanded = !canMove || isReached;

  return (
    <div ref={mapRef} aria-hidden="true" className="hidden text-ink lg:block">
      <svg viewBox={`0 0 ${WIDTH} 640`} className="h-auto w-full">
        <clipPath id="checks-drawn"><motion.rect x="0" y="0" height="640" width={canMove ? drawn : WIDTH} /></clipPath>
        <g {...LINE} clipPath="url(#checks-drawn)">
          <path d="M176 320H248M248 104V536M248 104H336M248 320H336M248 536H336" />
          <path d="M516 104H848M516 320H848M516 536H848" strokeDasharray="2 6" />
          <path d="M848 104V536M848 320H912" />
        </g>
        <g {...LINE}>
          <path d="M16 200H176V440H16Z" fill="var(--color-paper)" />
          <path d="M16 232H176M40 264H152M40 288H152M40 312H104" />
          <path d="M32 344H160V408H32Z" />
        </g>
        <text x="96" y="222" textAnchor="middle" className="fill-ink font-body text-[14px] font-semibold">Your label</text>
        <text x="96" y="384" textAnchor="middle" className="fill-ink font-stamp text-[24px] font-black">200 SL</text>
        {marks.map((mark, index) => <Drum key={mark} x={336} y={12 + index * 216} mark={mark} />)}
        <g transform="rotate(-4 1012 320)">
          <motion.g
            initial={false} animate={isLanded ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.25 }}
            transition={isLanded && canMove ? { duration: 0.16, ease: [0.16, 1, 0.3, 1] } : { duration: 0 }}
          >
            <path d="M914 274H1110V366H914Z" fill="none" stroke="var(--color-banned)" strokeWidth="5" />
            <text x="1012" y="340" textAnchor="middle" className="fill-banned font-stamp text-[56px] font-black">BANNED</text>
          </motion.g>
        </g>
        <text x="1012" y="412" textAnchor="middle" className="fill-ink font-body text-[16px] font-semibold">Your verdict, with its source</text>
      </svg>
    </div>
  );
}
