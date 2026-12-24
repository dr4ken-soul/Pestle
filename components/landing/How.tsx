"use client";

import { animate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { TurnLeftIcon, TurnRightIcon } from "@/components/icons";
import { Reveal } from "@/components/ui/Reveal";
import { useCanTurnPhone } from "@/lib/hooks/useCanTurnPhone";
import { useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { BUTTON_TURN, draggedPose, shortestTurn, TURN_STOPS } from "@/lib/phoneTurn";
import { styles } from "@/lib/styles";
import type { SlipData } from "@/lib/types";

const Phone3D = dynamic(() => import("@/components/landing/Phone3D"), { ssr: false });

const STEPS = [
  { title: "Photograph the label", text: "Take a clear photo of the panel that lists the active ingredients.", still: "/mockups/how-1-read.png", alt: "Pestle on a phone, reading a pesticide label line by line" },
  { title: "Confirm what Pestle read", text: "Pestle reads the ingredients. You fix anything it got wrong.", still: "/mockups/how-2-confirm.png", alt: "Pestle on a phone, asking the user to confirm the ingredients" },
  { title: "Read the slip", text: "Each ingredient is checked against the lists, with its source beside it.", still: "/mockups/how-3-slip.png", alt: "Pestle on a phone, showing an inspection slip stamped banned" },
];
const STAMP_AT = 0.7;
/** How far the section must scroll, as a share of its trip, before a phone turned by hand eases home. */
const HOME_AFTER = 0.03;
const HAND_SPRING = { type: "spring", stiffness: 120, damping: 22 } as const;

type Stage = { step: 0 | 1 | 2; isStamped: boolean };
type Drag = { id: number; x: number; y: number; turn: number; tilt: number };

/**
 * Three steps told by scrolling, with the working docket on a 3D phone that turns as the page scrolls and by hand. The 3D
 * code loads only when the section is near, and never without WebGL2, with reduced motion, with data saver or on a slow
 * phone. Stills of the same phone take its place.
 * @param props The example slip and its photo.
 * @returns The section.
 */
export function How({ slip, photoUrl }: { slip: SlipData; photoUrl: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const [stage, setStage] = useState<Stage>({ step: 0, isStamped: false });
  const [isNear, setIsNear] = useState(false);
  const isWide = useMediaQuery("(min-width: 1024px)");
  const isReduced = useReducedMotion();
  const canTurn = useCanTurnPhone(isReduced);
  const isPhoneStage = canTurn && !isWide;
  const has3D = canTurn && isNear;

  const { scrollYProgress: trackProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const { scrollYProgress: listProgress } = useScroll({ target: listRef, offset: ["start 0.66", "end 0.66"] });
  const { scrollYProgress: trip } = useScroll({ target: trackRef, offset: ["start end", "end start"] });
  const scroll = useSpring(useTransform(trip, TURN_STOPS.progress, TURN_STOPS.degrees), { stiffness: 140, damping: 26 });
  const hand = useMotionValue(0);
  const tilt = useMotionValue(0);
  const turn = useMemo(() => ({ scroll, hand, tilt }), [scroll, hand, tilt]);
  const heldAtRef = useRef<number | null>(null);

  useEffect(() => {
    const progress = isWide ? trackProgress : listProgress;
    /**
     * Shows the step for one scroll position.
     * @param at The share of the steps already scrolled.
     */
    const show = (at: number) => {
      const step = at < 0.33 ? 0 : at < 0.66 ? 1 : 2;
      const isStamped = at >= STAMP_AT;
      setStage((current) => (current.step === step && current.isStamped === isStamped ? current : { step, isStamped }));
    };
    show(progress.get());
    return progress.on("change", show);
  }, [isWide, listProgress, trackProgress]);

  useEffect(() => trip.on("change", (at) => {
    if (heldAtRef.current === null || dragRef.current || Math.abs(at - heldAtRef.current) < HOME_AFTER) return;
    heldAtRef.current = null;
    hand.set(shortestTurn(hand.get()));
    animate(hand, 0, HAND_SPRING);
    animate(tilt, 0, HAND_SPRING);
  }), [hand, tilt, trip]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !canTurn) return;
    const observer = new IntersectionObserver(([entry]) => setIsNear(entry.isIntersecting), { rootMargin: "100% 0px" });
    observer.observe(track);
    return () => observer.disconnect();
  }, [canTurn]);

  /**
   * Turns the phone by one press of a button.
   * @param degrees How far, with left as negative.
   */
  const turnBy = (degrees: number) => {
    heldAtRef.current = trip.get();
    animate(hand, Math.round(hand.get() / BUTTON_TURN) * BUTTON_TURN + degrees, HAND_SPRING);
  };

  /**
   * Takes hold of the phone.
   * @param event The press.
   */
  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || dragRef.current) return;
    hand.stop();
    tilt.stop();
    dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY, turn: hand.get(), tilt: tilt.get() };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  /**
   * Turns the phone with the pointer. A finger only turns it sideways, because moving up and down scrolls the page.
   * @param event The movement.
   */
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const start = dragRef.current;
    if (!start || start.id !== event.pointerId) return;
    const pose = draggedPose(start, { x: event.clientX - start.x, y: event.pointerType === "touch" ? 0 : event.clientY - start.y });
    hand.set(pose.turn);
    tilt.set(pose.tilt);
  };

  /**
   * Lets go of the phone, which carries on a little in the same direction.
   * @param event The release, or the browser taking the finger for scrolling.
   */
  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.id !== event.pointerId) return;
    dragRef.current = null;
    heldAtRef.current = trip.get();
    animate(hand, hand.get() + hand.getVelocity() * 0.2, HAND_SPRING);
  };

  return (
    <section id="how" aria-labelledby="how-title" className="relative bg-paper">
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-[0.035] mix-blend-multiply" />
      <div ref={trackRef} className={`relative lg:py-0 lg:motion-safe:h-[300vh] lg:motion-reduce:py-32 ${isPhoneStage ? "pt-24" : "py-24"}`}>
        <div className={`${styles.shell} gap-x-12 lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:grid lg:motion-safe:h-dvh lg:motion-safe:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:motion-safe:grid-rows-[1fr_auto_auto_1fr]`}>
          <h2 id="how-title" className={`${styles.sectionHeading} lg:motion-safe:col-start-1 lg:motion-safe:row-start-2`}>
            <Reveal way="wipe" isInline>Three steps, one verdict</Reveal>
          </h2>
          <div
            data-phone-stage="" className={`${isPhoneStage ? "sticky top-0 z-10 -mx-5 mt-6 block h-[66dvh] border-b border-rule bg-paper pt-20 sm:-mx-8" : "relative hidden"} lg:motion-safe:static lg:motion-safe:col-start-2 lg:motion-safe:row-span-full lg:motion-safe:row-start-1 lg:motion-safe:mx-0 lg:motion-safe:mt-0 lg:motion-safe:block lg:motion-safe:h-[min(86dvh,820px)] lg:motion-safe:self-center lg:motion-safe:border-0 lg:motion-safe:bg-transparent lg:motion-safe:pt-0`}
          >
            <div className="flex h-full flex-col">
              <div
                aria-hidden="true" onPointerDown={has3D ? startDrag : undefined} onPointerMove={has3D ? drag : undefined} onPointerUp={endDrag} onPointerCancel={endDrag}
                className={`relative min-h-0 flex-1 select-none ${has3D ? "cursor-grab touch-pan-y active:cursor-grabbing" : ""}`}
              >
                {has3D ? (
                  <Phone3D step={stage.step} isStamped={stage.isStamped} slip={slip} photoUrl={photoUrl} turn={turn} />
                ) : (
                  STEPS.map((step, index) => (
                    <Image
                      key={step.still} src={step.still} alt="" width={960} height={1440} sizes="560px"
                      className={`absolute inset-0 size-full object-contain ${stage.step === index ? "" : "invisible"}`}
                    />
                  ))
                )}
              </div>
              {canTurn ? (
                <div className="flex h-14 shrink-0 items-center justify-center gap-2">
                  <button type="button" aria-label="Turn the phone left" onClick={() => turnBy(-BUTTON_TURN)} className={styles.iconButton}><TurnLeftIcon /></button>
                  <p className={styles.small}>Drag the phone to turn it</p>
                  <button type="button" aria-label="Turn the phone right" onClick={() => turnBy(BUTTON_TURN)} className={styles.iconButton}><TurnRightIcon /></button>
                </div>
              ) : null}
            </div>
          </div>
          <ol ref={listRef} className={`flex flex-col lg:motion-safe:col-start-1 lg:motion-safe:row-start-3 lg:motion-safe:mt-10 lg:motion-safe:gap-8 ${isPhoneStage ? "" : "mt-10 gap-12"}`}>
            {STEPS.map((step, index) => {
              const tone = stage.step === index ? "lg:motion-safe:text-ink" : "lg:motion-safe:text-ink-muted";
              return (
                <li key={step.title} aria-current={!isReduced && (isWide || isPhoneStage) && stage.step === index ? "step" : undefined} className={`text-ink transition-colors duration-100 ${tone} ${isPhoneStage ? "h-[72dvh] lg:h-auto" : ""}`}>
                  <div className={isPhoneStage ? "sticky top-[66dvh] pt-5 lg:static lg:pt-0" : ""}>
                    <h3 className="font-stamp text-[28px] font-bold uppercase leading-[1] lg:text-[36px]">{step.title}</h3>
                    <p className="mt-2 max-w-[40ch] font-body text-[17px] leading-[1.55]">{step.text}</p>
                    {isPhoneStage ? null : (
                      <Reveal className="lg:motion-safe:hidden">
                        <Image
                          src={step.still} alt={step.alt} width={960} height={1440} sizes="(min-width: 400px) 320px, 80vw"
                          className="mx-auto mt-6 h-auto w-[min(320px,80vw)]"
                        />
                      </Reveal>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
