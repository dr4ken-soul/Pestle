"use client";

import { useSyncExternalStore } from "react";

/**
 * Listens for the connection coming and going.
 * @param onChange Called on each change.
 * @returns Stops listening.
 */
function subscribe(onChange: () => void): () => void {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/**
 * Follows the browser's connection.
 * @returns False only when the browser says it is offline.
 */
export function useOnline(): boolean {
  return useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
}
