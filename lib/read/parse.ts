import type { Confidence, FieldKey, ReadErrorCode, ReadEvent, Region } from "@/lib/types";

const FIELD_KEYS: Record<string, FieldKey> = {
  product: "product",
  nafdac_no: "nafdacNo",
  made_on: "madeOn",
  expires_on: "expiresOn",
};

const EMPTY_WORDS = new Set(["", "null", "none", "n/a", "na", "unknown", "not visible", "not readable", "unreadable", "not found"]);

/**
 * Accepts a printed value only when it is a short, non-empty string.
 * @param value Anything from the model.
 * @param limit The longest value to accept.
 * @returns The trimmed text, or null.
 */
function readText(value: unknown, limit: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.replace(/\s+/g, " ").trim();
  return EMPTY_WORDS.has(text.toLowerCase()) || /^<[^>]*>$/.test(text) || text.length > limit ? null : text;
}

/**
 * Treats anything other than a clear "high" as low confidence.
 * @param value Anything from the model.
 * @returns The confidence.
 */
function readConfidence(value: unknown): Confidence {
  return value === "high" ? "high" : "low";
}

/**
 * Accepts a text location only when it lies inside the photo.
 * @param value Anything from the model.
 * @returns The region, or undefined.
 */
function readRegion(value: unknown): Region | undefined {
  if (!Array.isArray(value) || value.length !== 4) return undefined;
  if (!value.every((part) => typeof part === "number" && Number.isFinite(part) && part >= 0 && part <= 1)) return undefined;
  const [x, y, width, height] = value as number[];
  if (width <= 0 || height <= 0 || x + width > 1.001 || y + height > 1.001) return undefined;
  return { x, y, width, height };
}

/**
 * Checks whether a value is a plain object.
 * @param value Any value.
 * @returns True for a plain object.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Turns one single-value field into an event.
 * @param key The model's key.
 * @param value The model's value.
 * @returns The event, null when the label does not show the field, or "malformed".
 */
function fieldEvent(key: string, value: unknown): ReadEvent | null | "malformed" {
  if (value === null || value === undefined) return null;
  if (!isRecord(value)) return "malformed";
  if (typeof value.value !== "string" && value.value !== null) return "malformed";
  const text = readText(value.value, 160);
  if (!text) return null;
  const sourceText = readText(value.source_text, 200);
  return { type: "field", key: FIELD_KEYS[key], value: text, confidence: readConfidence(value.confidence), ...(sourceText ? { sourceText } : {}) };
}

/**
 * Turns one ingredient into an event.
 * @param value The model's array element.
 * @returns The event, null when it has no name, or "malformed".
 */
function ingredientEvent(value: unknown): ReadEvent | null | "malformed" {
  if (!isRecord(value) || (typeof value.name !== "string" && value.name !== null)) return "malformed";
  const name = readText(value.name, 120);
  if (!name) return null;
  const amount = readText(value.amount, 80);
  const sourceText = readText(value.source_text, 200);
  const region = readRegion(value.region);
  return {
    type: "ingredient", name, confidence: readConfidence(value.confidence),
    ...(amount ? { amount } : {}), ...(sourceText ? { sourceText } : {}), ...(region ? { region } : {}),
  };
}

/**
 * Finds the end of the JSON value that starts at a position.
 * @param text The text received so far.
 * @param start The index of the value's first character.
 * @returns The index after the value, or -1 when it has not fully arrived.
 */
function endOfValue(text: string, start: number): number {
  const first = text[start];
  if (first === undefined) return -1;
  if (first !== "{" && first !== "[" && first !== '"') {
    const rest = /^[^,\]}\s]+(?=[,\]}\s])/.exec(text.slice(start));
    return rest ? start + rest[0].length : -1;
  }
  let depth = 0;
  let isInString = false;
  for (let index = start; index < text.length; index += 1) {
    const char = text[index];
    if (isInString) {
      if (char === "\\") index += 1;
      else if (char === '"') {
        isInString = false;
        if (depth === 0) return index + 1;
      }
    } else if (char === '"') isInString = true;
    else if (char === "{" || char === "[") depth += 1;
    else if (char === "}" || char === "]") {
      depth -= 1;
      if (depth === 0) return index + 1;
    }
  }
  return -1;
}

/**
 * Moves past white space and commas.
 * @param text The text received so far.
 * @param start Where to begin.
 * @returns The index of the next meaningful character.
 */
function skipGap(text: string, start: number): number {
  let index = start;
  while (index < text.length && /[\s,]/.test(text[index])) index += 1;
  return index;
}

/**
 * Reads the model's reply as it streams in and gives an event for every field that is complete and valid.
 * The whole reply is checked again at the end, and anything malformed becomes "unreadable", never a guess.
 */
export class LabelReader {
  private text = "";
  private position = -1;
  private isInIngredients = false;
  private isClosed = false;
  private error: ReadErrorCode | null = null;
  private count = 0;
  private hasStatus = false;

  /**
   * Adds a piece of the reply.
   * @param chunk Text from the model.
   * @returns Events for every field completed by this piece.
   */
  push(chunk: string): ReadEvent[] {
    this.text += chunk;
    if (this.error || this.isClosed) return [];
    const events: ReadEvent[] = [];
    if (this.position === -1) {
      const open = this.text.indexOf("{");
      if (open === -1) return events;
      this.position = open + 1;
    }
    while (!this.error && !this.isClosed && this.step(events)) {
      // Each step consumes one complete value.
    }
    return events;
  }

  /** True once the whole object has arrived, or the reading has failed. Nothing after that can change it. */
  get isFinished(): boolean {
    return this.isClosed || this.error !== null;
  }

  /**
   * Closes the stream.
   * @returns The final event: done, or the error that ended the reading.
   */
  finish(): ReadEvent {
    if (this.error) return { type: "error", code: this.error };
    if (!this.isClosed || !this.hasStatus || this.count === 0) return { type: "error", code: "unreadable" };
    return { type: "done" };
  }

  /**
   * Consumes the next complete value if it has arrived.
   * @param events Collects the events.
   * @returns True when a value was consumed.
   */
  private step(events: ReadEvent[]): boolean {
    const start = skipGap(this.text, this.position);
    const char = this.text[start];
    if (char === undefined) return false;
    if (this.isInIngredients) return this.stepIngredient(start, char, events);
    if (char === "}") {
      this.isClosed = true;
      return false;
    }
    if (char !== '"') return this.fail("unreadable");
    const keyEnd = endOfValue(this.text, start);
    if (keyEnd === -1) return false;
    const colon = /^\s*:\s*/.exec(this.text.slice(keyEnd));
    if (!colon) return this.text.slice(keyEnd).trim() === "" ? false : this.fail("unreadable");
    const valueStart = keyEnd + colon[0].length;
    if (this.text[valueStart] === undefined) return false;
    const key = this.parse(start, keyEnd);
    if (key === "ingredients" && this.text[valueStart] === "[") {
      this.isInIngredients = true;
      this.position = valueStart + 1;
      return true;
    }
    const valueEnd = endOfValue(this.text, valueStart);
    if (valueEnd === -1) return false;
    const value = this.parse(valueStart, valueEnd);
    if (value === undefined) return this.fail("unreadable");
    this.position = valueEnd;
    if (key === "status") return this.readStatus(value);
    if (key === "ingredients") return value === null ? true : this.fail("unreadable");
    if (typeof key === "string" && Object.hasOwn(FIELD_KEYS, key)) return this.emit(fieldEvent(key, value), events);
    return true;
  }

  /**
   * Consumes the next element of the ingredients array.
   * @param start The index of the element.
   * @param char Its first character.
   * @param events Collects the events.
   * @returns True when an element or the end of the array was consumed.
   */
  private stepIngredient(start: number, char: string, events: ReadEvent[]): boolean {
    if (char === "]") {
      this.isInIngredients = false;
      this.position = start + 1;
      return true;
    }
    const end = endOfValue(this.text, start);
    if (end === -1) return false;
    const value = this.parse(start, end);
    if (value === undefined) return this.fail("unreadable");
    this.position = end;
    return this.emit(ingredientEvent(value), events);
  }

  /**
   * Handles the reply's status.
   * @param value The status value.
   * @returns True when reading can go on.
   */
  private readStatus(value: unknown): boolean {
    this.hasStatus = true;
    if (value === "ok") return true;
    return this.fail(value === "not_label" ? "not_label" : "unreadable");
  }

  /**
   * Records an event, or fails the reading when the value was malformed.
   * @param event The outcome of validating a value.
   * @param events Collects the events.
   * @returns True when reading can go on.
   */
  private emit(event: ReadEvent | null | "malformed", events: ReadEvent[]): boolean {
    if (event === "malformed" || !this.hasStatus) return this.fail("unreadable");
    if (event) {
      this.count += 1;
      events.push(event);
    }
    return true;
  }

  /**
   * Ends the reading.
   * @param code The reason.
   * @returns Always false, so the caller stops.
   */
  private fail(code: ReadErrorCode): false {
    this.error = code;
    return false;
  }

  /**
   * Parses a slice of the reply.
   * @param start The first index.
   * @param end The index after the last character.
   * @returns The value, or undefined when it is not valid JSON.
   */
  private parse(start: number, end: number): unknown {
    try {
      return JSON.parse(this.text.slice(start, end));
    } catch {
      return undefined;
    }
  }
}
