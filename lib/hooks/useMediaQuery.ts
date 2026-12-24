"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Follows a media query. The server and the first render use false.
 * @param query The media query.
 * @returns Whether it matches now.
 */
export function useMediaQuery(query: string): boolean {
  /** Listens for changes. @param onChange Called on each one. @returns A function that stops listening. */
  const subscribe = useCallback((onChange: () => void) => {
    const list = window.matchMedia(query);
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}
