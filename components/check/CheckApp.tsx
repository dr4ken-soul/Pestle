"use client";

import { AnimatePresence } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ConfirmForm } from "@/components/check/ConfirmForm";
import { PhotoInput } from "@/components/check/PhotoInput";
import { SlipView } from "@/components/check/SlipView";
import { ReadingDocket } from "@/components/docket/ReadingDocket";
import { AlertIcon, CameraIcon } from "@/components/icons";
import { SamplesSheet } from "@/components/sheets/SamplesSheet";
import { AppBar } from "@/components/ui/AppBar";
import { OfflineStrip } from "@/components/ui/OfflineStrip";
import { lagosDate } from "@/lib/date";
import { resizePhoto } from "@/lib/image/resize";
import { streamReading } from "@/lib/read/client";
import { findSample, type Sample } from "@/lib/samples";
import { styles } from "@/lib/styles";
import type { FieldKey, Ingredient, SlipData, Verdict } from "@/lib/types";
import { VERDICT_NAMES } from "@/lib/verdictCopy";

type Step = "idle" | "reading" | "confirm" | "slip";
type Photo = { blob: Blob; url: string; sampleId?: string };
type Fields = Partial<Record<FieldKey, string>>;
type Phase = "still" | "sending" | "reading" | "service_error" | "checking" | "list_error";
type Notice = "unreadable" | "not_label" | "camera" | "lost" | null;

const STEP_NAMES: Record<Exclude<Step, "idle">, string> = { reading: "Reading the label", confirm: "Confirm ingredients", slip: "Your slip" };
const FIELD_NAMES: Record<FieldKey, string> = { product: "Product name", nafdacNo: "NAFDAC no.", madeOn: "Manufacture date", expiresOn: "Expiry date" };
const NOTICES: Record<Exclude<Notice, null>, string> = {
  unreadable: "We couldn't read this label. Try again with the ingredient panel flat and in good light.",
  not_label: "This doesn't look like a pesticide label.",
  camera: "Pestle can't use your camera. Choose a photo from your gallery instead, or allow camera access in your browser settings.",
  lost: "Your photo wasn't kept. Please check it again.",
};
const STORAGE_KEY = "pestle.ingredients";
const CLIENT_TIMEOUT_MS = 45_000;

/**
 * Keeps the user's edits on this device until the slip is made. A blocked store is not an error.
 * @param ingredients The rows, or null to clear them.
 */
function saveEdits(ingredients: Ingredient[] | null): void {
  try {
    if (ingredients) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(ingredients));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Private browsing can refuse storage. The edits still live in memory.
  }
}

/**
 * Reads back the edits a refresh would otherwise lose. Anything out of shape is ignored.
 * @returns The rows, or null when none are kept.
 */
function loadEdits(): Ingredient[] | null {
  try {
    const rows: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
    if (!Array.isArray(rows)) return null;
    const kept = rows.flatMap((row: Partial<Ingredient> | null) => (typeof row?.name === "string" && row.name.trim()
      ? [{ name: row.name, amount: typeof row.amount === "string" ? row.amount : undefined, confidence: row.confidence === "low" ? "low" as const : "high" as const }]
      : []));
    return kept.length > 0 ? kept.map((row, index) => ({ ...row, id: `k${index + 1}` })) : null;
  } catch {
    return null;
  }
}

/**
 * The whole check: idle, reading, confirm and slip. The step lives in the address bar, the photo only in memory.
 * @param props The listed names offered as suggestions while editing.
 * @returns The app screens.
 */
export function CheckApp({ knownNames }: { knownNames: string[] }) {
  const params = useSearchParams();
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [fields, setFields] = useState<Fields>({});
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [hasReading, setHasReading] = useState(false);
  const [slip, setSlip] = useState<SlipData | null>(null);
  const [phase, setPhase] = useState<Phase>("still");
  const [notice, setNotice] = useState<Notice>(null);
  const [message, setMessage] = useState("");
  const [isSamplesOpen, setIsSamplesOpen] = useState(false);
  const [canChooseFile, setCanChooseFile] = useState(false);
  const [isStampFresh, setIsStampFresh] = useState(false);
  const [keptRows, setKeptRows] = useState<Ingredient[] | null>(null);

  const requestId = useRef(0);
  const abort = useRef<AbortController | null>(null);
  const nextRow = useRef(0);
  const photoUrl = useRef<string | null>(null);
  const hasStarted = useRef(false);
  const mainRef = useRef<HTMLElement>(null);

  const asked = params.get("step");
  const isBusyReading = phase === "sending" || phase === "reading" || phase === "service_error";
  const step: Step =
    asked === "reading" && photo && isBusyReading ? "reading"
      : asked === "confirm" && hasReading ? "confirm"
        : asked === "slip" && slip ? "slip"
          : "idle";

  /**
   * Moves to a step in the address bar, as a history entry of its own unless it replaces the current one.
   * @param next The step.
   * @param isReplacing Whether to replace the current entry.
   */
  const goTo = useCallback((next: Step, isReplacing = false) => {
    const url = next === "idle" ? "/check" : `/check?step=${next}`;
    if (isReplacing) window.history.replaceState({ pestleStep: true }, "", url);
    else window.history.pushState({ pestleStep: true }, "", url);
    window.scrollTo(0, 0);
  }, []);

  /** Ends any request in flight and makes its late replies count for nothing. */
  const cancelRequest = useCallback(() => {
    requestId.current += 1;
    abort.current?.abort();
    abort.current = null;
  }, []);

  /**
   * Holds the photo in memory and lets go of the last one.
   * @param next The photo, or null.
   */
  const keepPhoto = useCallback((next: Photo | null) => {
    if (photoUrl.current) URL.revokeObjectURL(photoUrl.current);
    photoUrl.current = next?.url ?? null;
    setPhoto(next);
  }, []);

  /**
   * Sends a photo for reading and fills the docket as fields arrive.
   * @param next The resized photo.
   */
  const read = useCallback(async (next: Photo) => {
    cancelRequest();
    const id = requestId.current;
    const controller = new AbortController();
    abort.current = controller;
    const timer = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);
    /** Tells whether this is still the newest request. @returns False once another has started. */
    const isCurrent = () => requestId.current === id;
    const found: Ingredient[] = [];
    let outcome: "done" | "unreadable" | "not_label" | "service_error" = "service_error";
    setFields({});
    setIngredients([]);
    setHasReading(false);
    setSlip(null);
    setNotice(null);
    setKeptRows(null);
    saveEdits(null);
    setPhase("sending");
    setMessage("Sending your photo");
    try {
      await streamReading(next.blob, controller.signal, () => {
        if (!isCurrent()) return;
        setPhase("reading");
        setMessage("Reading the label");
      }, (event) => {
        if (!isCurrent()) return;
        if (event.type === "field") {
          setFields((current) => ({ ...current, [event.key]: event.value }));
          setMessage(FIELD_NAMES[event.key]);
        } else if (event.type === "ingredient") {
          nextRow.current += 1;
          const { name, amount, sourceText, region, confidence } = event;
          found.push({ id: `i${nextRow.current}`, name, amount, sourceText, region, confidence });
          setIngredients([...found]);
          setMessage("Active ingredients");
        } else {
          outcome = event.type === "done" ? "done" : event.code;
        }
      });
    } catch {
      outcome = "service_error";
    }
    window.clearTimeout(timer);
    if (!isCurrent()) return;
    if (outcome === "service_error") {
      setPhase("service_error");
      setMessage("");
      return;
    }
    setPhase("still");
    if (outcome === "done") {
      if (found.length === 0) {
        nextRow.current += 1;
        setIngredients([{ id: `i${nextRow.current}`, name: "", confidence: "low" }]);
      } else {
        saveEdits(found);
      }
      setHasReading(true);
      setMessage("Confirm ingredients");
      goTo("confirm", true);
    } else {
      setNotice(outcome);
      setMessage("");
      goTo("idle", true);
    }
  }, [cancelRequest, goTo]);

  /**
   * Starts a check with a photo from the user or a sample.
   * @param source The image.
   * @param sampleId The sample's id, when it is one.
   * @param isReplacing Whether the reading step replaces the current history entry.
   */
  const start = useCallback(async (source: Blob, sampleId?: string, isReplacing = false) => {
    cancelRequest();
    const id = requestId.current;
    setNotice(null);
    setMessage("Sending your photo");
    try {
      const blob = await resizePhoto(source);
      if (requestId.current !== id) return;
      const next = { blob, url: URL.createObjectURL(blob), sampleId };
      keepPhoto(next);
      goTo("reading", isReplacing);
      void read(next);
    } catch {
      if (requestId.current !== id) return;
      setMessage("");
      setNotice("unreadable");
    }
  }, [cancelRequest, goTo, keepPhoto, read]);

  /**
   * Runs the check with one of the sample labels.
   * @param sample The sample.
   */
  const startSample = useCallback(async (sample: Sample) => {
    setIsSamplesOpen(false);
    try {
      const response = await fetch(sample.image);
      if (!response.ok) throw new Error("Sample not found");
      await start(await response.blob(), sample.id, Boolean(window.history.state?.pestleSheet));
    } catch {
      setNotice("unreadable");
    }
  }, [start]);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    const sample = findSample(params.get("sample"));
    if (sample) {
      window.history.replaceState({}, "", "/check");
      void startSample(sample);
    } else if (params.get("step")) {
      window.history.replaceState({}, "", "/check");
      setNotice("lost");
      setKeptRows(loadEdits());
    }
  }, [params, startSample]);

  useEffect(() => {
    const busyStep = phase === "sending" || phase === "reading" ? "reading" : phase === "checking" ? "confirm" : null;
    if (!busyStep) return;
    /** Drops the request when the user goes back past the screen that is waiting for it. The address changes before the event. */
    const handlePop = () => {
      if (new URLSearchParams(window.location.search).get("step") === busyStep) return;
      cancelRequest();
      setPhase("still");
      setMessage("");
    };
    window.addEventListener("popstate", handlePop);
    return () => window.removeEventListener("popstate", handlePop);
  }, [cancelRequest, phase]);

  useEffect(() => {
    if (step !== "idle") mainRef.current?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => () => {
    abort.current?.abort();
    if (photoUrl.current) URL.revokeObjectURL(photoUrl.current);
  }, []);

  /** Goes back one step through history, or to the idle screen when there is no step behind. */
  const goBack = () => {
    if (window.history.state?.pestleStep) window.history.back();
    else goTo("idle", true);
  };

  /** Stops the reading and returns to the idle screen. The photo stays in memory. */
  const cancel = () => {
    cancelRequest();
    setPhase("still");
    setMessage("");
    goBack();
  };

  /** Sends the confirmed ingredients for the verdict. */
  const check = async () => {
    const confirmed = ingredients
      .map((ingredient) => ({ ...ingredient, name: ingredient.name.trim(), amount: ingredient.amount?.trim() || undefined }))
      .filter((ingredient) => ingredient.name);
    cancelRequest();
    const id = requestId.current;
    const controller = new AbortController();
    abort.current = controller;
    setPhase("checking");
    setMessage("Checking");
    try {
      const response = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients: confirmed.map(({ id: rowId, name }) => ({ id: rowId, name })), madeOn: fields.madeOn }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`Check failed with status ${response.status}`);
      const verdict = (await response.json()) as Verdict;
      if (requestId.current !== id) return;
      setSlip({ ...fields, ingredients: confirmed, verdict, checkedAt: verdict.checkedAt, sample: photo?.sampleId });
      setIngredients(confirmed);
      setPhase("still");
      setIsStampFresh(true);
      setMessage(`Verdict: ${VERDICT_NAMES[verdict.overall]}`);
      saveEdits(null);
      goTo("slip");
    } catch {
      if (requestId.current !== id) return;
      setPhase("list_error");
      setMessage("");
    }
  };

  /**
   * Applies the user's edits. Any earlier slip no longer matches them.
   * @param next The rows.
   */
  const changeIngredients = (next: Ingredient[]) => {
    if (phase === "checking") cancelRequest();
    setPhase("still");
    setIngredients(next);
    setSlip(null);
    saveEdits(next);
  };

  /** Adds an empty row and moves focus into it. */
  const addIngredient = () => {
    nextRow.current += 1;
    changeIngredients([...ingredients, { id: `i${nextRow.current}`, name: "", confidence: "high" }]);
    const index = ingredients.length;
    window.setTimeout(() => document.querySelector<HTMLInputElement>(`[data-ingredient="${index}"]`)?.focus(), 0);
  };

  /** Goes on with the ingredients kept from before a refresh. The photo and the other fields are gone. */
  const carryOn = () => {
    setIngredients(keptRows ?? []);
    setHasReading(true);
    setNotice(null);
    setKeptRows(null);
    goTo("confirm");
  };

  /** Clears everything for the next product. */
  const checkAnother = () => {
    cancelRequest();
    keepPhoto(null);
    setFields({});
    setIngredients([]);
    setHasReading(false);
    setSlip(null);
    setMessage("");
    saveEdits(null);
    goTo("idle");
  };

  /** After the camera closes without a photo, offers the gallery, and says so when access was refused. */
  const handleCameraClosed = useCallback(async () => {
    setCanChooseFile(true);
    try {
      const permission = await navigator.permissions.query({ name: "camera" as PermissionName });
      if (permission.state === "denied") setNotice("camera");
    } catch {
      // Some browsers cannot be asked about the camera. The gallery choice is offered either way.
    }
  }, []);

  /**
   * Starts a check with a chosen file.
   * @param file The photo.
   */
  const handlePhoto = (file: File) => void start(file);

  const isRetake = notice === "unreadable" || notice === "not_label";

  return (
    <>
      <AppBar stepName={step === "idle" ? undefined : STEP_NAMES[step]} onBack={step === "reading" ? cancel : goBack} />
      <p role="status" className="sr-only">{message}</p>
      <main ref={mainRef} tabIndex={-1} className="relative z-10 outline-none">
        {step === "idle" ? (
          <div className="mx-auto flex max-w-[560px] flex-col gap-4 px-5 pb-16 pt-10">
            <h1 className={styles.screenTitle}>Check a label</h1>
            {notice ? (
              <p role="alert" className="flex items-start gap-2 border-2 border-ink bg-paper p-3 font-body text-[17px] font-semibold leading-[1.5] text-ink">
                <AlertIcon className="mt-1 shrink-0" /> {NOTICES[notice]}
              </p>
            ) : null}
            <p className={styles.body}>Photograph the panel that lists the active ingredients, in good light.</p>
            <PhotoInput className={styles.primaryButton} onPhoto={handlePhoto} onDismiss={handleCameraClosed}>
              <CameraIcon /> {isRetake ? "Retake photo" : "Take or choose a photo"}
            </PhotoInput>
            {canChooseFile ? (
              <PhotoInput className={styles.secondaryButton} hasCamera={false} onPhoto={handlePhoto}>Choose a photo from your gallery</PhotoInput>
            ) : null}
            {keptRows ? (
              <button type="button" onClick={carryOn} className={styles.secondaryButton}>Carry on with my ingredients</button>
            ) : null}
            <button type="button" onClick={() => setIsSamplesOpen(true)} className={styles.secondaryButton}>Try a sample label</button>
            <p className={styles.small}>Photos are not stored.</p>
          </div>
        ) : null}

        {step === "reading" && photo ? (
          <div className="mx-auto grid max-w-[1200px] gap-6 px-5 pb-16 pt-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:pt-12">
            <h1 className="sr-only">Reading the label</h1>
            <img
              src={photo.url} alt="The label photo you are checking"
              className="max-h-[40dvh] w-full object-contain lg:order-2 lg:max-h-[70dvh] lg:object-left-top [@media(max-height:640px)]:max-h-[30dvh]"
            />
            <div>
              {phase === "service_error" ? (
                <div role="alert" className="border-2 border-ink bg-paper p-5">
                  <p className={`${styles.bodyStrong} flex items-start gap-2`}><AlertIcon className="mt-0.5 shrink-0" /> Can&apos;t reach the checker right now.</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button type="button" onClick={() => void read(photo)} className={styles.primaryButton}>Try again</button>
                    <button type="button" onClick={cancel} className={styles.secondaryButton}>Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <p aria-hidden="true" className={`${styles.label} mb-3 text-center`}>{phase === "sending" ? "Sending your photo" : "Reading the label"}</p>
                  <ReadingDocket
                    date={lagosDate(new Date())} isSample={Boolean(photo.sampleId)}
                    lines={{
                      product: fields.product ?? null, nafdacNo: fields.nafdacNo ?? null, madeOn: fields.madeOn ?? null,
                      ingredients: ingredients.map((item) => [item.name, item.amount].filter(Boolean).join(" ")),
                    }}
                  />
                  <div className="mt-6 flex justify-center">
                    <button type="button" onClick={cancel} className={styles.secondaryButton}>Cancel</button>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : null}

        {step === "confirm" ? (
          <div className="mx-auto grid max-w-[1200px] gap-8 px-5 pb-16 pt-8 sm:px-8 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:items-start lg:pt-12">
            <ConfirmForm
              ingredients={ingredients} knownNames={knownNames} isChecking={phase === "checking"} hasListError={phase === "list_error"}
              onChange={changeIngredients} onAdd={addIngredient} onRetake={handlePhoto} onSubmit={() => void check()}
            />
            {photo ? (
              <img src={photo.url} alt="The label photo you are checking" className="max-h-[60dvh] w-full border-2 border-ink bg-paper object-contain p-1 lg:sticky lg:top-24 lg:max-h-[72dvh] lg:w-auto" />
            ) : null}
          </div>
        ) : null}

        {step === "slip" && slip ? (
          <div className="mx-auto max-w-[1200px] overflow-x-clip px-5 pb-20 pt-8 sm:px-8 lg:overflow-x-visible lg:pt-12">
            <SlipView slip={slip} photoUrl={photo?.url} isAnimated={isStampFresh} onCheckAnother={checkAnother} />
          </div>
        ) : null}
      </main>
      <AnimatePresence>
        {isSamplesOpen ? <SamplesSheet onClose={() => setIsSamplesOpen(false)} onPick={(sample) => void startSample(sample)} /> : null}
      </AnimatePresence>
      <OfflineStrip />
    </>
  );
}
