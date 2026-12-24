/** How far the phone has turned, in degrees, at each point of its section's trip up the screen. */
export const TURN_STOPS = { progress: [0, 0.25, 0.5, 0.75, 1], degrees: [72, 34, 0, -34, -72] };
/** The resting tilt towards the reader, in degrees. */
export const REST_TILT = -6;
/** The furthest a hand can tilt the phone from its resting tilt, in degrees. */
export const TILT_LIMIT = 24;
/** One press of a turn button, in degrees. */
export const BUTTON_TURN = 45;
/** Degrees turned for each pixel dragged. */
const DEGREES_PER_PIXEL = 0.5;

/**
 * Brings any turn back to the same pose within half a turn of the front, so easing home takes the short way round.
 * @param degrees Any turn, including several full ones.
 * @returns The same pose, from -180 up to but not including 180.
 */
export function shortestTurn(degrees: number): number {
  return ((((degrees + 180) % 360) + 360) % 360) - 180;
}

/**
 * Turns the phone under a moving finger or mouse.
 * @param start The hand's turn and tilt when the drag began.
 * @param moved How far the pointer has moved, in pixels.
 * @returns The new turn, without limit, and the tilt held inside its limit.
 */
export function draggedPose(start: { turn: number; tilt: number }, moved: { x: number; y: number }): { turn: number; tilt: number } {
  const tilt = start.tilt + moved.y * DEGREES_PER_PIXEL;
  return { turn: start.turn + moved.x * DEGREES_PER_PIXEL, tilt: Math.max(-TILT_LIMIT, Math.min(TILT_LIMIT, tilt)) };
}
