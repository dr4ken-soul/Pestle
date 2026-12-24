"use client";

import { useState } from "react";
import { TopographicFlow } from "@/components/reactdrops/topographic-flow";

/**
 * Contour lines in ink at 10% on paper, seeded once per load. The component stops drawing when it is off screen or the tab is
 * hidden, and holds one still frame under reduced motion or on a slow device.
 * @returns The drawing.
 */
export default function HeroBackdrop() {
  const [seed] = useState(() => Math.floor(Math.random() * 10_000) + 1);
  const [isSlow] = useState(() => navigator.hardwareConcurrency <= 4);
  return (
    <TopographicFlow
      preset="paper" backgroundColor="#F4EFE4" lineColor="#1A1712" accentColor="#1A1712" opacity={0.1} seed={seed} paused={isSlow}
      className="size-full"
    />
  );
}
