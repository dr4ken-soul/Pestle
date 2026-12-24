"use client";

import { useSyncExternalStore } from "react";

const NOTICE = "This browser can't run Pestle. Open the link in Chrome to check a label.";
const NOTICE_CLASS = "relative z-10 bg-ink px-5 py-4 font-body text-[17px] font-semibold text-paper";

/** The browser never changes while the page is open. @returns Nothing to stop. */
const subscribe = () => () => {};

/**
 * Tells Opera Mini users to switch browser. It shows without JavaScript, and also where Opera Mini runs a little of it.
 * @returns The notice, or nothing in other browsers.
 */
export function OperaMiniNotice() {
  const isOperaMini = useSyncExternalStore(subscribe, () => navigator.userAgent.includes("Opera Mini"), () => false);
  return (
    <>
      <noscript><p className={NOTICE_CLASS}>{NOTICE}</p></noscript>
      {isOperaMini ? <p role="alert" className={NOTICE_CLASS}>{NOTICE}</p> : null}
    </>
  );
}
