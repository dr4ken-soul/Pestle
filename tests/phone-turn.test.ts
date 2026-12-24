import { describe, expect, it } from "vitest";
import { draggedPose, shortestTurn, TILT_LIMIT, TURN_STOPS } from "@/lib/phoneTurn";

describe("turning the phone", () => {
  it("faces the reader half way and turns the same amount each side", () => {
    const { progress, degrees } = TURN_STOPS;
    expect(degrees[progress.indexOf(0.5)]).toBe(0);
    expect(degrees.map((degree) => 0 - degree).reverse()).toEqual(degrees.map((degree) => degree + 0));
  });

  it("goes home the short way round", () => {
    expect(shortestTurn(0)).toBe(0);
    expect(shortestTurn(370)).toBe(10);
    expect(shortestTurn(-350)).toBe(10);
    expect(shortestTurn(200)).toBe(-160);
    expect(shortestTurn(-725)).toBe(-5);
  });

  it("follows a drag without limit sideways and stops at the tilt limit", () => {
    expect(draggedPose({ turn: 0, tilt: 0 }, { x: 800, y: 0 })).toEqual({ turn: 400, tilt: 0 });
    expect(draggedPose({ turn: 10, tilt: 5 }, { x: -20, y: 10 })).toEqual({ turn: 0, tilt: 10 });
    expect(draggedPose({ turn: 0, tilt: 0 }, { x: 0, y: 900 }).tilt).toBe(TILT_LIMIT);
    expect(draggedPose({ turn: 0, tilt: 0 }, { x: 0, y: -900 }).tilt).toBe(-TILT_LIMIT);
  });
});
