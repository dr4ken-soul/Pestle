"use client";

import { GalaxyMockup } from "react-3d-mockups";
import { PhoneScreen } from "@/components/landing/PhoneScreen";
import type { SlipData } from "@/lib/types";

const DEGREE = Math.PI / 180;

/**
 * The angled 3D phone with the live docket on its screen. It draws only when its content changes.
 * @param props The step, the example slip and its photo, and whether the stamp should land.
 * @returns The phone.
 */
export default function Phone3D(props: { step: 0 | 1 | 2; slip: SlipData; photoUrl: string; isStamped: boolean }) {
  return (
    <GalaxyMockup rotation={[-6 * DEGREE, 18 * DEGREE, 0]} controls={false} surfaceBackground="#EAE2D0" color="#1A1712">
      <PhoneScreen {...props} />
    </GalaxyMockup>
  );
}
