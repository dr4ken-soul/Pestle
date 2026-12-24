"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

/**
 * Says when scroll motion may run: only in a running page, and never with reduced motion. The server's page is always complete.
 * @returns Whether to apply scroll-linked styles.
 */
export function useScrollMotion(): boolean {
  const isReduced = useReducedMotion();
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);
  return isMounted && isReduced === false;
}
