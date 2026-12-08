// @vitest-environment jsdom
/**
 * Where the note behind an element stands.
 *
 * Measuring a box belongs to a browser, so the boxes of this page are said by hand: the note is
 * placed from what `getBoundingClientRect` answers and from nothing else of a layout.
 */
import {beforeEach, describe, expect, it} from "vitest";
import {createInfo} from "../src/info.ts";

interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** A box of the glass, as the browser of a test answers it. */
function boxed(element: Element, box: Box): void {
  element.getBoundingClientRect = (): DOMRect => ({
    x: box.x, y: box.y, width: box.width, height: box.height,
    left: box.x, top: box.y, right: box.x + box.width, bottom: box.y + box.height,
    toJSON: () => ({}),
  }) as DOMRect;
}

/** How tall the note of these tests is, once the browser has laid its sentence out. */
const NOTE = 80;
/** Between the note and what it belongs to, which is `GAP` of the layer. */
const GAP = 12;

let surface: HTMLElement;

/** The note of one surface, and the element to rest a finger on. */
function layer(): HTMLElement {
  createInfo(surface);
  const note = surface.querySelector<HTMLElement>(".info-note");
  if (note === null) throw new Error("The layer drew no note.");
  boxed(note, {x: 0, y: 0, width: 340, height: NOTE});
  return note;
}

/** A finger of a mouse, which is what the page reports on a laptop. */
function rest(element: Element): void {
  element.dispatchEvent(new MouseEvent("pointermove", {bubbles: true}));
}

beforeEach(() => {
  document.body.replaceChildren();
  surface = document.createElement("div");
  document.body.appendChild(surface);
});

describe("the note behind an element", () => {
  it("stands under the element it belongs to", () => {
    const number = document.createElement("p");
    number.dataset["info"] = "What this number is.";
    surface.appendChild(number);
    boxed(number, {x: 400, y: 100, width: 200, height: 60});
    const note = layer();

    rest(number);

    expect(note.hidden).toBe(false);
    expect(note.style.top).toBe(`${100 + 60 + GAP}px`);
  });

  // Eight segments of a liver are one map, and a note under one of them lands on the next:
  // what the note explains is hidden by the note, which is the map a visitor is reading.
  it("stands clear of the whole drawing where the drawing says so", () => {
    const map = document.createElement("div");
    map.dataset["infoClear"] = "true";
    surface.appendChild(map);
    boxed(map, {x: 400, y: 100, width: 400, height: 400});
    const segment = document.createElement("div");
    segment.dataset["info"] = "What this segment is.";
    map.appendChild(segment);
    boxed(segment, {x: 400, y: 100, width: 400, height: 200});
    const note = layer();

    rest(segment);

    expect(note.style.top).toBe(`${100 + 400 + GAP}px`);
  });
});
