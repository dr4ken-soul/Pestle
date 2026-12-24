import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckApp } from "@/components/check/CheckApp";
import { AppBar } from "@/components/ui/AppBar";
import { Grain } from "@/components/ui/Grain";
import { OperaMiniNotice } from "@/components/ui/OperaMiniNotice";
import { bundledLists } from "@/lib/lists";
import { styles } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Check a label",
  description: "Photograph the panel that lists the active ingredients and see what the bans and hazard lists say about each one.",
};

/**
 * The app route. The lists stay on the server, and only the names go to the browser, for suggestions.
 * @returns The page.
 */
export default function CheckPage() {
  const knownNames = [...new Set(bundledLists.display.values())].sort((first, second) => first.localeCompare(second, "en"));
  return (
    <div className="print-page relative min-h-dvh bg-paper-2 text-ink antialiased">
      <Grain />
      <OperaMiniNotice />
      <Suspense
        fallback={
          <>
            <AppBar />
            <main className="relative z-10 mx-auto max-w-[560px] px-5 pt-10"><h1 className={styles.screenTitle}>Check a label</h1></main>
          </>
        }
      >
        <CheckApp knownNames={knownNames} />
      </Suspense>
    </div>
  );
}
