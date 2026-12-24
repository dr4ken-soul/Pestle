import { describe, expect, it } from "vitest";
import { formatLabelDate, formatLong, formatShort, isOnOrAfter, lagosDate, parseLabelDate } from "@/lib/date";

describe("parseLabelDate", () => {
  it.each([
    ["03/2025", { month: 3, year: 2025 }],
    ["03/25", { month: 3, year: 2025 }],
    ["14/03/2025", { day: 14, month: 3, year: 2025 }],
    ["14-03-25", { day: 14, month: 3, year: 2025 }],
    ["2025-03-14", { day: 14, month: 3, year: 2025 }],
    ["MAR 2025", { month: 3, year: 2025 }],
    ["14 March, 2025", { day: 14, month: 3, year: 2025 }],
    ["1st Sept 2025", { day: 1, month: 9, year: 2025 }],
  ])("reads %s", (text, expected) => expect(parseLabelDate(text)).toEqual(expected));

  it.each(["", "13/2025", "31/02/2025", "see base of bottle", "20250314X"])("refuses %s", (text) => {
    expect(parseLabelDate(text)).toBeNull();
  });
});

describe("isOnOrAfter", () => {
  it("compares whole months", () => {
    expect(isOnOrAfter({ month: 1, year: 2024 }, "2024-01-01")).toBe(true);
    expect(isOnOrAfter({ month: 12, year: 2023 }, "2024-01-01")).toBe(false);
  });

  it("does not guess when the ban falls inside the month", () => {
    expect(isOnOrAfter({ month: 5, year: 2023 }, "2023-05-02")).toBeNull();
    expect(isOnOrAfter({ day: 1, month: 5, year: 2023 }, "2023-05-02")).toBe(false);
  });
});

it("formats dates the Nigerian way", () => {
  expect(formatShort("2026-12-24")).toBe("24 Dec 2026");
  expect(formatLong("2024-01-01")).toBe("1 January 2024");
  expect(formatLabelDate("03/2025")).toBe("Mar 2025");
  expect(formatLabelDate("BN 77")).toBe("BN 77");
});

it("uses the date in Lagos", () => {
  expect(lagosDate(new Date("2026-12-24T23:30:00Z"))).toBe("2026-12-25");
});
