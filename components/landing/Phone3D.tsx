"use client";

import { useFrame, useThree } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import { memo, useEffect, useRef, type ReactNode } from "react";
import { Galaxy, MockupCanvas } from "react-3d-mockups";
import type { Group } from "three";
import { PhoneScreen } from "@/components/landing/PhoneScreen";
import { REST_TILT } from "@/lib/phoneTurn";
import type { SlipData } from "@/lib/types";

const RADIANS = Math.PI / 180;
/** Near enough to fill the stage, and far enough that no corner is cut off side on. */
const CAMERA = { position: [0, 0.3, 7.15], fov: 40 } as const;

/** The turn from scrolling, and the turn and tilt from the visitor's hand, all in degrees. */
export type PhoneTurn = { scroll: MotionValue<number>; hand: MotionValue<number>; tilt: MotionValue<number> };

/**
 * Turns whatever it holds and asks for a new frame only while something is moving.
 * @param props The turn and the phone.
 * @returns The turning group.
 */
function Turntable({ turn, children }: { turn: PhoneTurn; children: ReactNode }) {
  const groupRef = useRef<Group>(null);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const stops = [turn.scroll, turn.hand, turn.tilt].map((value) => value.on("change", () => invalidate()));
    invalidate();
    return () => stops.forEach((stop) => stop());
  }, [invalidate, turn]);

  useFrame(() => {
    groupRef.current?.rotation.set((REST_TILT + turn.tilt.get()) * RADIANS, (turn.scroll.get() + turn.hand.get()) * RADIANS, 0);
  }, -1);

  return <group ref={groupRef}>{children}</group>;
}

type Phone3DProps = { step: 0 | 1 | 2; slip: SlipData; photoUrl: string; isStamped: boolean; turn: PhoneTurn };

/**
 * The 3D phone with the live docket on its screen. It follows the page's scroll and the visitor's hand, and draws only while
 * it turns or its screen changes.
 * @param props The step, the example slip and its photo, whether the stamp should land, and the turn.
 * @returns The phone.
 */
function Phone3D({ turn, ...screen }: Phone3DProps) {
  return (
    <MockupCanvas controls={false} camera={{ position: [...CAMERA.position], fov: CAMERA.fov }}>
      <Turntable turn={turn}>
        <Galaxy surfaceBackground="#EAE2D0" color="#1A1712">
          <PhoneScreen {...screen} />
        </Galaxy>
      </Turntable>
    </MockupCanvas>
  );
}

export default memo(Phone3D);
