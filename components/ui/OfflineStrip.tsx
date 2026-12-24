"use client";

import { AlertIcon } from "@/components/icons";
import { useOnline } from "@/lib/hooks/useOnline";

/**
 * Says that checking needs a connection while the device is offline.
 * @returns The strip inside an assertive live region.
 */
export function OfflineStrip() {
  const isOnline = useOnline();
  return (
    <div role="alert" className="print-hidden fixed inset-x-0 bottom-0 z-70">
      {isOnline ? null : (
        <p className="flex items-center justify-center gap-2 bg-ink px-5 py-3 font-body text-[15px] font-semibold text-paper">
          <AlertIcon /> You&apos;re offline. Checking needs a connection.
        </p>
      )}
    </div>
  );
}
