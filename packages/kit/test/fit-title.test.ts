/** @vitest-environment jsdom */

/**
 * A title which is one long word, which German builds and the four tables are full of.
 *
 * jsdom lays nothing out, so the width of the panel and the width the title wants are given to
 * the element here. That is the whole input of the thing being tested: what it does with the two
 * numbers, and the floor it refuses to go below.
 */

import {describe, expect, it} from "vitest";

import {fitTitle, titleHtml} from "../src/chrome.js";

/** The size of the title, inline where the thing being tested set one, else the stylesheet's. */
function sizeOf(element: HTMLElement): number {
  return Number.parseFloat(element.style.fontSize || "32");
}

/**
 * A title in a panel `room` wide, whose longest word wants `needed` at the full size and shrinks
 * with the type, less `fixed` pixels which do not shrink at all, like the ring of the dot.
 *
 * The size it starts from is in a stylesheet and never inline, which is where the stylesheet of
 * the kit puts it, and what lets the thing being tested measure the full size every time rather
 * than the size it set itself a moment ago.
 */
function title(room: number, needed: number, fixed = 0): HTMLElement {
  document.head.innerHTML = "<style>h1 { font-size: 32px; }</style>";
  const element = document.createElement("h1");
  document.body.replaceChildren(element);
  Object.defineProperty(element, "clientWidth", {value: room, configurable: true});
  Object.defineProperty(element, "scrollWidth", {
    get: () => Math.round(fixed + (needed - fixed) * sizeOf(element) / 32), configurable: true,
  });
  return element;
}

describe("a title which does not fit the panel", () => {
  // The word would otherwise be broken wherever the line ends, with no hyphen to say so,
  // because a browser hyphenates only in a language it has a dictionary for.
  it("gives up size rather than letting the word be broken in two", () => {
    const element = title(315, 348);
    fitTitle(element);
    expect(Number.parseFloat(element.style.fontSize)).toBeCloseTo(32 * (315 / 348), 1);
    expect(element.scrollWidth).toBeLessThanOrEqual(315);
  });

  // The ring of the dot is a line of fixed width, so shrinking the type by the share it is too
  // wide leaves it a little too wide still, and a title a pixel too wide loses its dot.
  it("checks the size it set and shrinks again while the title is still too wide", () => {
    const element = title(236, 300, 20);
    fitTitle(element);
    expect(element.scrollWidth).toBeLessThanOrEqual(236);
    expect(Number.parseFloat(element.style.fontSize)).toBeLessThan(32 * (236 / 300));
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

describe("the dot of a title", () => {
  /** The title as the panel writes it, on the page. */
  function written(text: string): HTMLElement {
    const element = document.createElement("h1");
    element.innerHTML = titleHtml(text);
    document.body.replaceChildren(element);
    return element;
  }

  // A narrow space which does not break is not enough: the dot is a box of its own and Chrome
  // breaks a line before a box, so "Operation der Leber" filling the panel left its dot alone
  // on the next line.
  it("is one piece with the last word, which does not wrap", () => {
    const element = written("Operation der Leber");
    const end = element.querySelector(".title-end");
    expect(end?.textContent).toBe("Leber\u202fi");
    expect(end?.querySelector(".info-dot")).not.toBeNull();
    expect(element.textContent).toBe("Operation der Leber\u202fi");
  });

  it("takes the whole of a title of one word along", () => {
    const element = written("Medikamentenabbau");
    expect(element.querySelector(".title-end")?.textContent).toBe("Medikamentenabbau\u202fi");
    expect(element.firstChild).toBe(element.querySelector(".title-end"));
  });

  it("writes the words of a title as text, not as markup", () => {
    const element = written("Lobes & <b>more</b>");
    expect(element.querySelector("b")).toBeNull();
    expect(element.textContent).toBe("Lobes & <b>more</b>\u202fi");
  });
});

describe("a title measured in fractions of a pixel", () => {
  // The panel of the glimepiride table at 1440 pixels in German: the title and its dot came out
  // 236.2 pixels wide in a panel of 235.6, which the rounded widths of an element both call 236.
  it("sees an overflow smaller than a pixel, which the rounded widths hide", () => {
    const element = title(236, 236);
    const wants = (size: number): number => 236.22 * size / 32;
    const computed = window.getComputedStyle.bind(window);
    window.getComputedStyle = (target: Element, pseudo?: string | null): CSSStyleDeclaration => {
      const style = computed(target, pseudo);
      if (target !== element) return style;
      const width = element.style.width === "min-content" ? wants(sizeOf(element)) : 235.625;
      return new Proxy(style, {
        get: (base, name) => name === "width" ? `${width}px` : Reflect.get(base, name),
      });
    };
    try {
      fitTitle(element);
    } finally {
      window.getComputedStyle = computed;
    }
    const size = Number.parseFloat(element.style.fontSize);
    expect(size).toBeLessThan(32);
    expect(wants(size)).toBeLessThanOrEqual(235.625);
    expect(element.style.width).toBe("");
  });
});
