"use client";

import { useEffect, useRef, type ReactNode } from "react";

type PhotoInputProps = { children: ReactNode; className: string; hasCamera?: boolean; onPhoto: (file: File) => void; onDismiss?: () => void };

/**
 * A visible label around the native file input, which opens the camera or the gallery.
 * @param props The label content, its style and the handlers.
 * @returns The control.
 */
export function PhotoInput({ children, className, hasCamera = true, onPhoto, onDismiss }: PhotoInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const input = inputRef.current;
    if (!input || !onDismiss) return;
    input.addEventListener("cancel", onDismiss);
    return () => input.removeEventListener("cancel", onDismiss);
  }, [onDismiss]);

  return (
    <label className={`${className} relative cursor-pointer has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus`}>
      {children}
      <input
        ref={inputRef} type="file" accept="image/*" capture={hasCamera ? "environment" : undefined} className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onPhoto(file);
        }}
      />
    </label>
  );
}
