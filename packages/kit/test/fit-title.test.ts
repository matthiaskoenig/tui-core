/** @vitest-environment jsdom */

/**
 * A title which is one long word, which German builds and the four tables are full of.
 *
 * jsdom lays nothing out, so the width of the panel and the width the title wants are given to
 * the element here. That is the whole input of the thing being tested: what it does with the two
 * numbers, and the floor it refuses to go below.
 */

import {describe, expect, it} from "vitest";

import {fitTitle} from "../src/chrome.js";

/**
 * A title in a panel `room` wide, whose longest word wants `needed`.
 *
 * The size it starts from is in a stylesheet and never inline, which is where the stylesheet of
 * the kit puts it, and what lets the thing being tested measure the full size every time rather
 * than the size it set itself a moment ago.
 */
function title(room: number, needed: number): HTMLElement {
  document.head.innerHTML = "<style>h1 { font-size: 32px; }</style>";
  const element = document.createElement("h1");
  document.body.replaceChildren(element);
  Object.defineProperty(element, "clientWidth", {value: room, configurable: true});
  Object.defineProperty(element, "scrollWidth", {value: needed, configurable: true});
  return element;
}

describe("a title which does not fit the panel", () => {
  // The word would otherwise be broken wherever the line ends, with no hyphen to say so,
  // because a browser hyphenates only in a language it has a dictionary for.
  it("gives up size rather than letting the word be broken in two", () => {
    const element = title(315, 348);
    fitTitle(element);
    expect(Number.parseFloat(element.style.fontSize)).toBeCloseTo(32 * (315 / 348), 1);
  });

  // A title of several words wraps between them, which is what wrapping is for.
  it("leaves a title which fits alone", () => {
    const element = title(315, 315);
    fitTitle(element);
    // Nothing inline, so the title is the size the stylesheet of the kit says it is.
    expect(element.style.fontSize).toBe("");
  });

  // Small enough and it has stopped being the title of the table, so it stops there and the
  // rest is the browser's problem again.
  it("stops at the floor rather than shrinking a very long word to nothing", () => {
    const element = title(100, 1000);
    fitTitle(element);
    expect(Number.parseFloat(element.style.fontSize)).toBeCloseTo(32 * 0.7, 1);
  });

  // Called again on a shorter title, it has to measure the full size and not the shrunk one,
  // or every update would shrink the panel a little further.
  it("measures from the size the stylesheet gives, not from the size it last set", () => {
    const element = title(315, 348);
    fitTitle(element);
    const once = element.style.fontSize;
    fitTitle(element);
    expect(element.style.fontSize).toBe(once);
  });

  // Before the panel is on the page there is nothing to measure against, and a zero would
  // otherwise shrink the title to the floor for good.
  it("does nothing while the panel has no width yet", () => {
    const element = title(0, 0);
    fitTitle(element);
    expect(element.style.fontSize).toBe("");
  });
});

describe("what a title is measured as", () => {
  /** The panel as the kit writes it: the title, then the dot of its note, held by a narrow space. */
  function withDot(words: string, room: number, needed: number): HTMLElement {
    const element = title(room, needed);
    element.textContent = `${words} `;
    element.append(Object.assign(document.createElement("i"), {className: "info-dot", textContent: "i"}));
    return element;
  }

  // The dot belongs to the end of the word and cannot leave it, so the two are one line or the
  // title is too big. Measured as it wraps, the word fits and the dot sits alone below it.
  it("measures a title of one word as one line, dot and all", () => {
    const element = withDot("Medikamentenabbau", 315, 350);
    fitTitle(element);
    expect(element.style.whiteSpace).toBe("");
    expect(Number.parseFloat(element.style.fontSize)).toBeCloseTo(32 * (315 / 350), 1);
  });

  // Several words wrap between themselves, which costs the title no size at all.
  it("measures a title of several words as it wraps", () => {
    const element = withDot("Operation der Leber", 315, 315);
    fitTitle(element);
    expect(element.style.fontSize).toBe("");
  });
});
