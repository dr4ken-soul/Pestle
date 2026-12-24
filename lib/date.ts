const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** A label date. Labels often print only a month and a year. */
export type LabelDate = { year: number; month: number; day?: number };

/**
 * Finds the month number for an English month name or its abbreviation.
 * @param word A word from the label, in any case.
 * @returns 1 to 12, or null when the word is not a month.
 */
function monthFromWord(word: string): number | null {
  const lower = word.toLowerCase();
  if (lower.length < 3) return null;
  const index = MONTHS.findIndex((month) => month.toLowerCase().startsWith(lower.slice(0, 3)));
  if (index === -1) return null;
  const full = MONTHS[index].toLowerCase();
  return full.startsWith(lower) || lower === "sept" ? index + 1 : null;
}

/**
 * Checks that a parsed date exists on the calendar.
 * @param date The candidate date.
 * @returns The same date, or null when it is impossible.
 */
function validate(date: LabelDate): LabelDate | null {
  if (date.month < 1 || date.month > 12 || date.year < 1950 || date.year > 2100) return null;
  if (date.day !== undefined) {
    const lastDay = new Date(Date.UTC(date.year, date.month, 0)).getUTCDate();
    if (date.day < 1 || date.day > lastDay) return null;
  }
  return date;
}

/**
 * Expands a two-digit year to this century.
 * @param text Two or four digits.
 * @returns The four-digit year.
 */
function expandYear(text: string): number {
  return text.length === 2 ? 2000 + Number(text) : Number(text);
}

/**
 * Reads a date as printed on a Nigerian label, where the day comes before the month.
 * @param text The date as read.
 * @returns The date, or null when it cannot be read with certainty.
 */
export function parseLabelDate(text: string | undefined): LabelDate | null {
  if (!text) return null;
  const clean = text.trim().replace(/\s+/g, " ").replace(/(\d)(st|nd|rd|th)\b/gi, "$1");

  const iso = /^(\d{4})[-/.](\d{1,2})(?:[-/.](\d{1,2}))?$/.exec(clean);
  if (iso) {
    return validate({ year: Number(iso[1]), month: Number(iso[2]), ...(iso[3] ? { day: Number(iso[3]) } : {}) });
  }
  const dayFirst = /^(\d{1,2})(?: ?[-/.] ?| )(\d{1,2})(?: ?[-/.] ?| )(\d{4}|\d{2})$/.exec(clean);
  if (dayFirst) {
    return validate({ day: Number(dayFirst[1]), month: Number(dayFirst[2]), year: expandYear(dayFirst[3]) });
  }
  const monthYear = /^(\d{1,2})(?: ?[-/.] ?| )(\d{4}|\d{2})$/.exec(clean);
  if (monthYear) return validate({ month: Number(monthYear[1]), year: expandYear(monthYear[2]) });

  const worded = /^(?:(\d{1,2})[ \-/.,]{0,3})?([A-Za-z]{3,9})[ \-/.,]{0,3}(?:(\d{1,2})[ ,]{1,3})?(\d{4}|\d{2})$/.exec(clean);
  if (worded) {
    const month = monthFromWord(worded[2]);
    if (month === null) return null;
    const day = worded[1] ?? worded[3];
    return validate({ month, year: expandYear(worded[4]), ...(day ? { day: Number(day) } : {}) });
  }
  return null;
}

/**
 * Compares a label date with a ban date.
 * @param made The manufacture date, possibly without a day.
 * @param banFrom The ban date as an ISO string.
 * @returns True when made on or after the ban, false when before it, null when the label is too vague to tell.
 */
export function isOnOrAfter(made: LabelDate, banFrom: string): boolean | null {
  const lastDay = new Date(Date.UTC(made.year, made.month, 0)).getUTCDate();
  const earliest = Date.UTC(made.year, made.month - 1, made.day ?? 1);
  const latest = Date.UTC(made.year, made.month - 1, made.day ?? lastDay);
  const ban = Date.parse(`${banFrom}T00:00:00Z`);
  if (earliest >= ban) return true;
  if (latest < ban) return false;
  return null;
}

/**
 * Formats a date in the short Nigerian style used in the data type, such as "24 Dec 2026".
 * @param iso An ISO date or date and time.
 * @returns The formatted date.
 */
export function formatShort(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return `${day} ${MONTHS[month - 1].slice(0, 3)} ${year}`;
}

/**
 * Formats a date in full, such as "1 January 2024".
 * @param iso An ISO date.
 * @returns The formatted date.
 */
export function formatLong(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

/**
 * Formats a date read from a label, and keeps the original text when it cannot be parsed.
 * @param text The date as read.
 * @returns The formatted date or the original text.
 */
export function formatLabelDate(text: string): string {
  const date = parseLabelDate(text);
  if (!date) return text;
  const month = MONTHS[date.month - 1].slice(0, 3);
  return date.day ? `${date.day} ${month} ${date.year}` : `${month} ${date.year}`;
}

/**
 * Gives the calendar date in Lagos, so a slip made after midnight carries the local day.
 * @param now The current instant.
 * @returns An ISO date.
 */
export function lagosDate(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
}
