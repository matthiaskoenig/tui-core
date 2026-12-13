/**
 * The surface a table is drawn on, and how large the one the visitor stands at is.
 *
 * Everything of a table is drawn on one surface, 1920 by 1080: the body in the middle, the cards
 * beside the objects, the panel at the edge. The table of the exhibition is 4K, which is that
 * same surface at twice the size, and what a visitor must see there is the same picture twice as
 * large rather than the same picture with half the ink in it.
 *
 * One number says how large a surface is, and the stylesheet is where it is said: the size of the
 * text of the page, which it takes from the window. Everything of the furniture of a table is a
 * multiple of that size, in `rem`, so the page is at the right size before a line of script has
 * run. This is where the drawing of a table reads it back, because a scene is drawn in the
 * pixels of the surface and the browser scales the whole of it, the lines, the text and the
 * layout together, through the viewBox it is given.
 *
 * So a table lays itself out in `surfaceViewport()`, not in the window. What stays in the pixels
 * of the glass is what the glass itself measures: a finger of the tracker, the box of an element
 * and the note the info layer puts beside it.
 *
 * The surface is never smaller than 1920 by 1080 in its own pixels, whatever the window: the
 * stylesheet scales it to fit the window and puts no floor under that. A floor of ten pixels of
 * text once kept the page readable in a small window, and handed a table on a phone a surface of
 * 624 by 1350 instead, into which no scene fits: the panel lay over the body and the cards hung
 * off the edge of the glass. A small window is a small table, and still the whole of one.
 */

import type {Viewport} from "./types.js";

/** The surface the tables were drawn on, in its own pixels. */
export const SURFACE: Viewport = {width: 1920, height: 1080};

/** The size of the text of the page on that surface, which the stylesheet scales from. */
export const SURFACE_TEXT = 16;

/**
 * When the surface is turned a quarter: a phone or a tablet held upright.
 *
 * Every table is drawn across, 1920 by 1080, with the panel at one edge, the body in the middle
 * and the cards at the other edge. A window which is taller than it is wide cannot carry that
 * at a size anybody can read: 390 by 844 is a surface of 1920 by 4154 at a fifth of its size,
 * with the body stretched down a strip in the middle. So a screen held upright shows the
 * surface across its long side, as a phone shows a film, and the visitor turns the phone to
 * read it. A phone which turns its page by itself never meets this, because turned it is no
 * longer upright.
 *
 * It is a phone or a tablet and not any tall window: a window beside the simulator on a laptop
 * is taller than it is wide as well, and the screen of a laptop cannot be turned. The
 * stylesheet turns the surface under the same query, `@media` of this very string, which is
 * what keeps the drawing and the page turned together.
 */
export const TURN_QUERY = "(orientation: portrait) and (hover: none) and (pointer: coarse)";

/** Whether the surface is turned a quarter on this screen, see `TURN_QUERY`. */
export function surfaceTurned(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia(TURN_QUERY).matches;
}

/**
 * The surface in the pixels of the glass: the window, or the window across when the surface is
 * turned a quarter, because then the long side of the window is the width of the surface.
 */
export function windowViewport(): Viewport {
  if (typeof window === "undefined") return SURFACE;
  return surfaceTurned()
    ? {width: window.innerHeight, height: window.innerWidth}
    : {width: window.innerWidth, height: window.innerHeight};
}

/** A point, in the pixels of the glass or of the surface. */
export interface Point {
  readonly x: number;
  readonly y: number;
}

/** The box of an element on the surface, the way `getBoundingClientRect` gives one on the glass. */
export interface SurfaceBox {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

/**
 * Where a point of the surface is on the glass. The two are one space until the surface is
 * turned: turned, the top edge of the surface runs down the right side of the window.
 */
export function glassPoint(point: Point): Point {
  if (!surfaceTurned()) return point;
  return {x: window.innerWidth - point.y, y: point.x};
}

/**
 * Where a point of the glass is on the surface: what `clientX` and `clientY` of an event, and
 * anything else the browser measures, are once the surface is turned.
 */
export function surfacePoint(point: Point): Point {
  if (!surfaceTurned()) return point;
  return {x: point.y, y: window.innerWidth - point.x};
}

/** The box the browser measured on the glass, as it lies on the surface. */
export function surfaceBox(box: SurfaceBox): SurfaceBox {
  if (!surfaceTurned()) {
    const {left, top, right, bottom, width, height} = box;
    return {left, top, right, bottom, width, height};
  }
  const left = box.top;
  const top = window.innerWidth - box.right;
  return {left, top, right: left + box.height, bottom: top + box.width, width: box.height, height: box.width};
}

/**
 * How many pixels of the glass one pixel of the drawing is: 1 on the surface the tables were
 * drawn on, 2 on the 4K table of the exhibition.
 *
 * It is read from the size of the text of the page rather than worked out again here, so that
 * the size of a surface is said in one place: a stylesheet which is loaded, a window of a shape
 * nobody thought of, and the floor under which nothing is allowed to shrink all reach the
 * drawing and the furniture around it as one number.
 */
export function surfaceScale(): number {
  if (typeof document === "undefined" || typeof getComputedStyle !== "function") return 1;
  const text = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
  return Number.isFinite(text) && text > 0 ? text / SURFACE_TEXT : 1;
}

/**
 * The window in the pixels of the drawing, which is what a scene is laid out in and what the
 * viewBox of it says.
 *
 * A 4K table hands a table the same 1920 by 1080 the laptop hands it and the browser draws it
 * twice as large. A window of another shape hands its own shape, in those same pixels, because
 * a table lays itself out for the surface it is on: a panel at the edge of a wider surface
 * stands further out, it does not stretch.
 */
export function surfaceViewport(
  size: Viewport = windowViewport(), scale: number = surfaceScale(),
): Viewport {
  if (!Number.isFinite(scale) || scale <= 0) return size;
  return {width: size.width / scale, height: size.height / scale};
}
