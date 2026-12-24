"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { ChromaticButton } from "@/components/reactdrops/chromatic-button";

/**
 * The last call to action. The button sits in a plain form, so it still opens the app before the page's code has loaded.
 * @returns The section.
 */
export function Closing() {
  const router = useRouter();

  /**
   * Opens the app without reloading the page.
   * @param event The form's submission.
   */
  const open = (event: FormEvent) => {
    event.preventDefault();
    router.push("/check");
  };

  return (
    <section id="start" aria-labelledby="start-title" className="bg-ink px-5 py-24 text-center text-paper lg:py-36">
      <h2 id="start-title" className="font-stamp text-[56px] font-bold uppercase leading-[0.95] text-paper lg:text-[112px]">Check before you buy.</h2>
      <form action="/check" onSubmit={open} className="mt-10">
        <ChromaticButton type="submit" borderRadius={4} className="pestle-chromatic">Check a label</ChromaticButton>
      </form>
    </section>
  );
}
