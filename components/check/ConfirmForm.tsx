"use client";

import { useId } from "react";
import { AlertIcon, CloseIcon, PlusIcon } from "@/components/icons";
import { PhotoInput } from "@/components/check/PhotoInput";
import { styles } from "@/lib/styles";
import type { Ingredient } from "@/lib/types";

type ConfirmFormProps = {
  ingredients: Ingredient[];
  knownNames?: string[];
  isChecking?: boolean;
  hasListError?: boolean;
  onChange: (ingredients: Ingredient[]) => void;
  onAdd: () => void;
  onRetake: (file: File) => void;
  onSubmit: () => void;
};

/**
 * Lets the user correct every ingredient before any verdict is given (rule R3).
 * @param props The rows, the known names and the handlers.
 * @returns The form.
 */
export function ConfirmForm({ ingredients, knownNames = [], isChecking, hasListError, onChange, onAdd, onRetake, onSubmit }: ConfirmFormProps) {
  const listId = useId();
  const canCheck = ingredients.some((ingredient) => ingredient.name.trim());

  /**
   * Saves an edit. An edited value no longer needs the "Check this" mark.
   * @param id The row.
   * @param change The new values.
   */
  const edit = (id: string, change: Partial<Ingredient>) =>
    onChange(ingredients.map((ingredient) => (ingredient.id === id ? { ...ingredient, ...change, confidence: "high" } : ingredient)));

  return (
    <form onSubmit={(event) => { event.preventDefault(); if (canCheck && !isChecking) onSubmit(); }}>
      <h1 className={styles.screenTitle}>Is this what the label says?</h1>
      <p className={`${styles.body} mt-3`}>Fix any ingredient Pestle misread before it is checked.</p>
      <ul className="mt-6 border-t-2 border-ink">
        {ingredients.map((ingredient, index) => {
          const isDoubtful = ingredient.confidence === "low";
          const markId = `${listId}-mark-${ingredient.id}`;
          return (
            <li key={ingredient.id} className="grid grid-cols-[minmax(0,1fr)_120px_auto] items-end gap-2 border-b border-rule py-3 max-[400px]:grid-cols-[minmax(0,1fr)_92px_auto]">
              <label className="min-w-0">
                <span className={`${styles.label} mb-1 block`}>Active ingredient</span>
                <input
                  className={styles.input} value={ingredient.name} list={listId} maxLength={120} autoComplete="off" autoCapitalize="none" spellCheck={false}
                  data-ingredient={index} aria-invalid="false" aria-describedby={isDoubtful ? markId : undefined}
                  onChange={(event) => edit(ingredient.id, { name: event.target.value })}
                />
              </label>
              <label className="min-w-0">
                <span className={`${styles.label} mb-1 block`}>Amount</span>
                <input
                  className={styles.input} value={ingredient.amount ?? ""} maxLength={80} autoComplete="off"
                  onChange={(event) => edit(ingredient.id, { amount: event.target.value })}
                />
              </label>
              <button
                type="button" aria-label={`Remove ${ingredient.name || "ingredient"}`} className={`${styles.iconButton} h-12`}
                onClick={() => onChange(ingredients.filter((item) => item.id !== ingredient.id))}
              >
                <CloseIcon />
              </button>
              {isDoubtful ? (
                <p id={markId} className="col-span-3 flex items-center gap-1.5 font-body text-[14px] font-semibold text-hazard"><AlertIcon /> Check this</p>
              ) : null}
            </li>
          );
        })}
      </ul>
      <datalist id={listId}>{knownNames.map((name) => <option key={name} value={name} />)}</datalist>
      {hasListError ? (
        <p role="alert" className="mt-4 flex items-start gap-2 border-2 border-banned p-3 font-body text-[16px] font-semibold text-banned">
          <AlertIcon className="mt-0.5 shrink-0" /> The lists couldn&apos;t be loaded, so there is no verdict yet.
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={isChecking || !canCheck} className={styles.primaryButton}>
          {isChecking ? "Checking" : hasListError ? "Try again" : "Check these"}
        </button>
        <button type="button" onClick={onAdd} className={styles.secondaryButton}><PlusIcon /> Add ingredient</button>
        <PhotoInput className={`${styles.textLink} inline-flex min-h-11 items-center px-1`} onPhoto={onRetake}>Retake photo</PhotoInput>
      </div>
    </form>
  );
}
