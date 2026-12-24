"use client";

import { motion, useScroll, useTransform } from "motion/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Docket } from "@/components/docket/Docket";
import { HeroHeadline } from "@/components/landing/HeroHeadline";
import { FanGallery } from "@/components/reactdrops/fan-gallery";
import { Reveal } from "@/components/ui/Reveal";
import { useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { useScrollMotion } from "@/lib/hooks/useScrollMotion";
import { COMMONS_FILE_PAGE, DEMO_SAMPLES } from "@/lib/samples";
import { styles } from "@/lib/styles";
import type { SlipData } from "@/lib/types";

const HeroBackdrop = dynamic(() => import("@/components/landing/HeroBackdrop"), { ssr: false });

const SESSION_KEY = "pestle-docket-entrance";
/** One card for each verdict on phones. */
const PHONE_CARDS = ["sample-paraquat", "sample-glyphosate", "sample-clear"];
const FAN_ITEMS = DEMO_SAMPLES.map((sample) => ({
  src: sample.image, alt: `Check the sample label ${sample.name}, ${sample.note}`, href: `/check?sample=${sample.id}`,
}));

/**
 * The first screen: the promise, two ways in, and a real result to look at.
 * @param props The example slip and its photo.
 * @returns The section.
 */
export function Hero({ slip, photoUrl }: { slip: SlipData; photoUrl: string }) {
  const router = useRouter();
  const heroRef = useRef<HTMLElement>(null);
  const fanRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [isEntering, setIsEntering] = useState(false);
  const isWide = useMediaQuery("(min-width: 1024px)");
  const canMove = useScrollMotion() && isWide;
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const docketY = useTransform(scrollYProgress, [0, 1], [0, -72]);
  const docketTurn = useTransform(scrollYProgress, [0, 1], [0, -4]);
  const fanY = useTransform(scrollYProgress, [0, 1], [0, 56]);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Private browsing can refuse storage. The entrance then plays once per page view.
    }
    setIsEntering(true);
  }, []);

  /** Brings the sample labels into view and puts the focus on the first one. */
  const showSamples = () => {
    const isWide = window.matchMedia("(min-width: 1024px)").matches;
    const holder = isWide ? fanRef.current : rowRef.current;
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    holder?.scrollIntoView({ block: "center", behavior: isStill ? "auto" : "smooth" });
    holder?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
  };

  useEffect(() => {
    const fan = fanRef.current;
    /**
     * Opens a fan card without reloading the page. Clicks that ask for a new tab are left alone.
     * @param event The click.
     */
    const openCard = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest("a");
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      router.push(link.getAttribute("href") ?? "/check");
    };
    fan?.addEventListener("click", openCard);
    return () => fan?.removeEventListener("click", openCard);
  }, [router]);

  return (
    <section ref={heroRef} id="hero" aria-label="Introduction" className="relative isolate min-h-[92dvh] [@media(max-height:640px)]:min-h-0 overflow-hidden pb-20 pt-28 lg:pb-28 lg:pt-36">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <HeroBackdrop />
        <div className="grain pointer-events-none absolute inset-0 opacity-[0.035] mix-blend-multiply" />
      </div>
      <div className={`${styles.shell} grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]`}>
        <div>
          <HeroHeadline />
          <p className="mt-6 max-w-[46ch] font-body text-[19px] leading-[1.55] text-ink-soft">
            Photograph a pesticide label. Pestle checks every active ingredient against Nigeria&apos;s bans and the world&apos;s hazard lists, and shows you where each answer comes from.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/check" className={styles.primaryButton}>Check a label</Link>
            <button type="button" onClick={showSamples} className={styles.secondaryButton}>Try a sample label</button>
          </div>
        </div>
        <div className={`relative ${isEntering ? "docket-in" : ""}`}>
          <motion.div style={canMove ? { y: docketY, rotate: docketTurn } : undefined} className="relative z-10 lg:-mb-24 lg:w-[110%] xl:w-[116.28%] lg:origin-top-left lg:rotate-[2deg] lg:scale-[0.86]">
            <Docket slip={slip} photoUrl={photoUrl} isPlain isAnimated={false} isTagHidden />
          </motion.div>
          <motion.div ref={fanRef} style={canMove ? { y: fanY } : undefined} className="relative z-0 -mt-40 hidden -translate-x-10 translate-y-8 lg:block">
            <FanGallery items={FAN_ITEMS} ariaLabel="Sample labels" aspectRatio={0.75} radius={2} />
          </motion.div>
          <p className={`${styles.small} relative z-10 mt-4 lg:mt-10`}>
            Example result from a real paraquat bottle.{" "}
            <a href={COMMONS_FILE_PAGE} className="inline-block py-1 text-ink underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">
              Photo: Lordcolus, CC BY 2.0.
            </a>
          </p>
          <Reveal className="lg:hidden">
            <div ref={rowRef} className="-mx-5 mt-8 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-2">
              {DEMO_SAMPLES.filter((sample) => PHONE_CARDS.includes(sample.id)).map((sample) => (
                <button
                  key={sample.id} type="button" onClick={() => router.push(`/check?sample=${sample.id}`)} aria-label={`Check the sample label ${sample.name}, ${sample.note}`}
                  className="w-[140px] shrink-0 snap-start border-2 border-ink bg-paper p-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <img src={sample.image} alt="" width={1200} height={1600} loading="lazy" className="h-auto w-full" />
                </button>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
