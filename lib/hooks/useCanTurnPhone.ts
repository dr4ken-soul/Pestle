"use client";

import { useEffect, useState } from "react";

type DeviceHints = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

/**
 * Finds out whether this browser can draw the 3D phone.
 * @returns True when WebGL2 works.
 */
function hasWebGl2(): boolean {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

/**
 * Decides whether to use the live 3D phone. Data saver, a missing WebGL2 and a small, slow phone all keep the stills.
 * @param isReduced Whether the visitor asked for less motion, or null before it is known.
 * @returns False on the server and until the device has been checked.
 */
export function useCanTurnPhone(isReduced: boolean | null): boolean {
  const [canTurn, setCanTurn] = useState(false);
  useEffect(() => {
    const device = navigator as DeviceHints;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const isSlowPhone = isTouch && (navigator.hardwareConcurrency <= 4 || (device.deviceMemory ?? 8) < 4);
    setCanTurn(isReduced === false && !device.connection?.saveData && !isSlowPhone && hasWebGl2());
  }, [isReduced]);
  return canTurn;
}
