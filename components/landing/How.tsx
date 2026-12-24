"use client";

import { useReducedMotion, useScroll } from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { styles } from "@/lib/styles";
import type { SlipData } from "@/lib/types";

const Phone3D = dynamic(() => import("@/components/landing/Phone3D"), { ssr: false });

const STEPS = [
  { title: "Photograph the label", text: "Take a clear photo of the panel that lists the active ingredients.", still: "/mockups/how-1-read.png", alt: "Pestle on a phone, reading a pesticide label line by line" },
  { title: "Confirm what Pestle read", text: "Pestle reads the ingredients. You fix anything it got wrong.", still: "/mockups/how-2-confirm.png", alt: "Pestle on a phone, asking the user to confirm the ingredients" },
  { title: "Read the slip", text: "Each ingredient is checked against the lists, with its source beside it.", still: "/mockups/how-3-slip.png", alt: "Pestle on a phone, showing an inspection slip stamped banned" },
];
const STAMP_AT = 0.7;

type Stage = { step: 0 | 1 | 2; isStamped: boolean };

/**
 * Finds out whether this browser can draw the 3D phone.
 * @returns True when WebGL2 works.
 */
function hasWebGl2(): boolean {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

/**
 * Three steps told by scrolling, with the working docket on a 3D phone. The 3D code loads only when the section is near,
 * and never without WebGL2 or with reduced motion. Stills of the same phone take its place.
 * @param props The example slip and its photo.
 * @returns The section.
 */
export function How({ slip, photoUrl }: { slip: SlipData; photoUrl: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage>({ step: 0, isStamped: false });
  const [isNear, setIsNear] = useState(false);
  const [canDraw, setCanDraw] = useState(false);
  const isWide = useMediaQuery("(min-width: 1024px)");
  const isReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const has3D = isWide && isReduced === false && isNear && canDraw;

  useEffect(() => scrollYProgress.on("change", (progress) => {
    const step = progress < 0.33 ? 0 : progress < 0.66 ? 1 : 2;
    const isStamped = progress >= STAMP_AT;
    setStage((current) => (current.step === step && current.isStamped === isStamped ? current : { step, isStamped }));
  }), [scrollYProgress]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !isWide || isReduced !== false) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setCanDraw((current) => current || hasWebGl2());
      setIsNear(entry.isIntersecting);
    }, { rootMargin: "100% 0px" });
    observer.observe(track);
    return () => observer.disconnect();
  }, [isReduced, isWide]);

  return (
    <section id="how" aria-labelledby="how-title" className="relative bg-paper">
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-[0.035] mix-blend-multiply" />
      <div ref={trackRef} className="relative py-24 lg:py-0 lg:motion-safe:h-[300vh] lg:motion-reduce:py-32">
        <div className={`${styles.shell} gap-12 lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:grid lg:motion-safe:h-dvh lg:motion-safe:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:motion-safe:items-center`}>
          <div>
            <h2 id="how-title" className={styles.sectionHeading}>Three steps, one verdict</h2>
            <ol className="mt-10 flex flex-col gap-12 lg:motion-safe:gap-8">
              {STEPS.map((step, index) => {
                const tone = stage.step === index ? "lg:motion-safe:text-ink" : "lg:motion-safe:text-ink-muted";
                return (
                  <li key={step.title} aria-current={isWide && !isReduced && stage.step === index ? "step" : undefined} className={`text-ink transition-colors duration-100 ${tone}`}>
                    <h3 className="font-stamp text-[28px] font-bold uppercase leading-[1] lg:text-[36px]">{step.title}</h3>
                    <p className="mt-2 max-w-[40ch] font-body text-[17px] leading-[1.55]">{step.text}</p>
                    <Image
                      src={step.still} alt={step.alt} width={960} height={1440} sizes="(min-width: 400px) 320px, 80vw"
                      className="mx-auto mt-6 h-auto w-[min(320px,80vw)] lg:motion-safe:hidden"
                    />
                  </li>
                );
              })}
            </ol>
          </div>
          <div aria-hidden="true" className="relative hidden h-[min(86dvh,820px)] lg:motion-safe:block">
            {has3D ? (
              <Phone3D step={stage.step} isStamped={stage.isStamped} slip={slip} photoUrl={photoUrl} />
            ) : (
              STEPS.map((step, index) => (
                <Image
                  key={step.still} src={step.still} alt="" width={960} height={1440} sizes="560px"
                  className={`absolute inset-0 size-full object-contain ${stage.step === index ? "" : "invisible"}`}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
