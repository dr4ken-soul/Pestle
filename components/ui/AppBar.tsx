import Link from "next/link";
import { BackIcon } from "@/components/icons";
import { styles } from "@/lib/styles";

/**
 * The frosted bar at the top of the app screens.
 * @param props The step name and back action, or neither on the idle screen.
 * @returns The bar.
 */
export function AppBar({ stepName, onBack }: { stepName?: string; onBack?: () => void }) {
  return (
    <header className="print-hidden sticky top-0 z-30 h-14 border-b border-rule bg-paper/70 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between px-5 sm:px-8">
        {stepName && onBack ? (
          <>
            <button type="button" aria-label="Back" onClick={onBack} className={`${styles.iconButton} -ml-3`}><BackIcon size={24} /></button>
            <p className={styles.label}>{stepName}</p>
            <span aria-hidden="true" className="w-8" />
          </>
        ) : (
          <>
            <Link href="/" className={`${styles.wordmark} inline-flex min-h-11 items-center focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus`}>Pestle</Link>
            <Link href="/sources" className={`${styles.textLink} inline-flex min-h-11 items-center text-[16px]`}>Sources</Link>
          </>
        )}
      </div>
    </header>
  );
}
