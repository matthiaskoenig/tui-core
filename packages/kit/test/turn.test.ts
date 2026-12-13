// @vitest-environment jsdom
/**
 * A phone or a tablet held upright, which shows the surface turned a quarter.
 *
 * A table is drawn across, 1920 by 1080, and a window of 390 by 844 cannot carry it upright at a
 * size anybody reads, so the surface is turned and laid out across the long side of the glass.
 * The stylesheet turns the page and the kit turns everything it measures; these hold the two to
 * the same query and the same quarter.
 */
import {readFileSync} from "node:fs";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";
import {afterEach, describe, expect, it} from "vitest";
import type {TablePointer, TableSnapshot} from "@tui-core/input";
import {pointerPoints} from "../src/info.ts";
import {
  glassPoint, surfaceBox, surfacePoint, surfaceTurned, surfaceViewport, TURN_QUERY, windowViewport,
} from "../src/surface.ts";

/** The stylesheet of the kit. jsdom gives `import.meta.url` a scheme `fs` cannot read. */
const STYLESHEET = join(dirname(fileURLToPath(import.meta.url)), "../src/table.css");

/** A window of this size, which the query of the turn does or does not match. */
function glass(width: number, height: number, turned: boolean): void {
  Object.defineProperty(window, "innerWidth", {value: width, configurable: true});
  Object.defineProperty(window, "innerHeight", {value: height, configurable: true});
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: (query: string) => ({matches: turned && query === TURN_QUERY, media: query}),
  });
}

afterEach(() => {
  Reflect.deleteProperty(window, "matchMedia");
  document.documentElement.style.fontSize = "";
});

function pointer(sessionId: number, x: number, y: number): TablePointer {
  return {sessionId, typeId: 0, x, y, radius: 0.02, press: 0.5, at: 0, mouse: false};
}

function snapshotOf(pointers: readonly TablePointer[]): TableSnapshot {
  return {
    pointers: new Map(pointers.map(one => [one.sessionId, one])),
    tokens: new Map(),
    sensor: {width: 1920, height: 1080},
    at: 0,
  };
}

describe("the query of the turn", () => {
  // The page and the drawing turn together or the fingers land beside what they touch.
  it("is the one the stylesheet turns the surface under", () => {
    const css = readFileSync(STYLESHEET, "utf8");
    expect(css).toContain(`@media ${TURN_QUERY} {`);
  });

  it("is a phone or a tablet held upright, never a tall window of a laptop", () => {
    expect(TURN_QUERY).toContain("(orientation: portrait)");
    expect(TURN_QUERY).toContain("(pointer: coarse)");
  });

  it("turns nothing where the page cannot be asked", () => {
    Reflect.deleteProperty(window, "matchMedia");
    expect(surfaceTurned()).toBe(false);
  });

  // The floor of ten pixels gave a phone a surface of 624 by 1350, into which no scene fits.
  it("puts no floor under the size of the surface", () => {
    const css = readFileSync(STYLESHEET, "utf8");
    expect(css).not.toMatch(/font-size:\s*max\(/);
  });
});

describe("a surface turned a quarter", () => {
  it("is laid out across the long side of the glass", () => {
    glass(390, 844, true);
    expect(surfaceTurned()).toBe(true);
    expect(windowViewport()).toEqual({width: 844, height: 390});
    // At the size the stylesheet gives it, the text of 5.78 pixels, the table is drawn into a
    // surface at least as large as the one it was drawn on.
    const drawn = surfaceViewport(windowViewport(), 844 / 1920);
    expect(drawn.width).toBeCloseTo(1920, 6);
    expect(drawn.height).toBeGreaterThanOrEqual(886);
  });

  it("is the glass itself where it is not turned", () => {
    glass(390, 844, false);
    expect(windowViewport()).toEqual({width: 390, height: 844});
    expect(glassPoint({x: 10, y: 20})).toEqual({x: 10, y: 20});
    expect(surfacePoint({x: 10, y: 20})).toEqual({x: 10, y: 20});
  });

  it("has its top edge down the right side of the glass", () => {
    glass(390, 844, true);
    expect(glassPoint({x: 0, y: 0})).toEqual({x: 390, y: 0});
    expect(glassPoint({x: 844, y: 390})).toEqual({x: 0, y: 844});
    expect(surfacePoint(glassPoint({x: 300, y: 100}))).toEqual({x: 300, y: 100});
  });

  it("puts a finger on the glass where the surface has the thing it touches", () => {
    glass(390, 844, true);
    // A finger a quarter across the surface and three quarters down it.
    expect(pointerPoints(snapshotOf([pointer(4, 0.25, 0.75)]))).toEqual([
      {id: 4, x: 97.5, y: 211, mouse: false},
    ]);
  });

  it("measures a box of the glass as it lies on the surface", () => {
    glass(390, 844, true);
    // A box at the top right of the glass, 40 wide and 100 tall, is at the top left of the
    // surface, 100 wide and 40 tall.
    const box = surfaceBox({left: 350, top: 0, right: 390, bottom: 100, width: 40, height: 100});
    expect(box).toEqual({left: 0, top: 0, right: 100, bottom: 40, width: 100, height: 40});
  });
});
