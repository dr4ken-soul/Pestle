"use client";

import { animate, motion, useDragControls, useMotionValue, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useId, useRef, type ReactNode } from "react";
import { CloseIcon } from "@/components/icons";
import { styles } from "@/lib/styles";

const DISMISS_DISTANCE = 80;
const DISMISS_VELOCITY = 600;

type SheetProps = { title: string; onClose: () => void; children: ReactNode; className?: string };

/**
 * A bottom sheet. Render it inside AnimatePresence. Close, Escape, Back, an outside tap and a downward swipe all dismiss it,
 * and focus returns to the control that opened it.
 * @param props The title, close handler and content.
 * @returns The sheet as a modal dialog.
 */
export function Sheet({ title, onClose, children, className }: SheetProps) {
  const titleId = useId();
  const isReduced = useReducedMotion();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const y = useMotionValue(0);
  const drag = useDragControls();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  /** Closes through history, so the entry added on opening is used up. */
  const dismiss = useCallback(() => {
    if (window.history.state?.pestleSheet) window.history.back();
    else onCloseRef.current();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    /** Closes the sheet when the user goes back. */
    const handlePopState = () => onCloseRef.current();
    if (dialog && !dialog.open) dialog.showModal();
    headingRef.current?.focus();
    if (!window.history.state?.pestleSheet) window.history.pushState({ pestleSheet: true }, "");
    window.addEventListener("popstate", handlePopState);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("popstate", handlePopState);
      document.documentElement.style.overflow = "";
      if (dialog?.open) dialog.close();
      opener?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    let startY = 0;
    let startTime = 0;
    let isPulling = false;
    /** Notes where a touch began. @param event The touch. */
    const handleStart = (event: TouchEvent) => {
      startY = event.touches[0].clientY;
      startTime = event.timeStamp;
      isPulling = false;
    };
    /** Pulls the sheet down only when its content is already at the top. @param event The touch. */
    const handleMove = (event: TouchEvent) => {
      const isPhoto = event.target instanceof Element && event.target.closest("[data-owns-gestures]");
      if (isPhoto || event.touches.length > 1) return;
      const travel = event.touches[0].clientY - startY;
      if (!isPulling && (content.scrollTop > 0 || travel < 6)) return;
      isPulling = true;
      if (event.cancelable) event.preventDefault();
      y.set(Math.max(0, travel));
    };
    /** Dismisses or settles the sheet. @param event The touch. */
    const handleEnd = (event: TouchEvent) => {
      if (!isPulling) return;
      isPulling = false;
      const speed = (y.get() / Math.max(1, event.timeStamp - startTime)) * 1000;
      if (y.get() > DISMISS_DISTANCE || speed > DISMISS_VELOCITY) dismiss();
      else animate(y, 0, { duration: 0.2, ease: [0.16, 1, 0.3, 1] });
    };
    content.addEventListener("touchstart", handleStart, { passive: true });
    content.addEventListener("touchmove", handleMove, { passive: false });
    content.addEventListener("touchend", handleEnd);
    return () => {
      content.removeEventListener("touchstart", handleStart);
      content.removeEventListener("touchmove", handleMove);
      content.removeEventListener("touchend", handleEnd);
    };
  }, [dismiss, y]);

  return (
    <dialog
      ref={dialogRef} aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      className="fixed inset-0 z-50 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent backdrop:bg-transparent"
    >
      <motion.div
        aria-hidden="true" onClick={dismiss}
        initial={{ opacity: isReduced ? 0.4 : 0 }} animate={{ opacity: 0.4 }} exit={{ opacity: 0 }}
        transition={{ duration: isReduced ? 0 : 0.24 }}
        className="absolute inset-0 z-40 bg-ink"
      />
      <motion.div
        initial={{ y: isReduced ? 0 : "100%" }} animate={{ y: 0 }} exit={{ y: isReduced ? 0 : "100%", transition: { duration: isReduced ? 0 : 0.2 } }}
        transition={{ duration: isReduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
        style={{ y }}
        drag="y" dragListener={false} dragControls={drag} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 1 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > DISMISS_DISTANCE || info.velocity.y > DISMISS_VELOCITY) dismiss();
        }}
        className={`fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[85dvh] max-w-[720px] flex-col rounded-t-[12px] bg-paper pb-[env(safe-area-inset-bottom)] text-ink ${className ?? ""}`}
      >
        <div className="shrink-0 cursor-grab touch-none" onPointerDown={(event) => drag.start(event)}>
          <div aria-hidden="true" className="mx-auto mt-3 h-1 w-10 bg-ink/30" />
          <div className="flex items-center justify-between gap-4 px-5 pt-2">
            <h2 id={titleId} ref={headingRef} tabIndex={-1} className="font-stamp text-[28px] font-bold uppercase leading-[0.95] outline-none">{title}</h2>
            <button type="button" aria-label="Close" onPointerDown={(event) => event.stopPropagation()} onClick={dismiss} className={`${styles.iconButton} -mr-2`}>
              <CloseIcon size={24} />
            </button>
          </div>
        </div>
        <div ref={contentRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6">{children}</div>
      </motion.div>
    </dialog>
  );
}
