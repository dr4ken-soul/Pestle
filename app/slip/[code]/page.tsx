import type { Metadata } from "next";
import { Suspense } from "react";
import { SharedSlip } from "@/components/docket/SharedSlip";
import { AppBar } from "@/components/ui/AppBar";
import { Grain } from "@/components/ui/Grain";

export const metadata: Metadata = {
  title: "Shared slip",
  description: "The result of a Pestle label check, with the source of every claim.",
  robots: { index: false },
};

/**
 * A shared slip. Everything it shows is inside the link itself.
 * @param props The route parameters.
 * @returns The page.
 */
export default function SlipPage({ params }: PageProps<"/slip/[code]">) {
  return (
    <div className="print-page relative min-h-dvh bg-paper-2 text-ink antialiased">
      <Grain />
      <AppBar />
      <main className="relative z-10 mx-auto max-w-[1200px] overflow-x-clip px-5 pb-20 pt-8 sm:px-8 lg:overflow-x-visible lg:pt-12">
        <Suspense fallback={null}><SharedSlip params={params} /></Suspense>
      </main>
    </div>
  );
}
