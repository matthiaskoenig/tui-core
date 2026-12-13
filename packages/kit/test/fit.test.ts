/** @vitest-environment jsdom */

/**
 * A line of SVG text which has to fit a width it does not choose, like the name of an object on
 * its card. jsdom lays nothing out, so a character is given ten pixels here, which is the whole
 * input of the thing being tested: what it does with a width that is too small.
 */

import {afterEach, beforeEach, describe, expect, it} from "vitest";

import {breakLines, fitText} from "../src/fit.ts";
import {svg} from "../src/svg.ts";

describe("the lines a text is broken into", () => {
  it("keeps a text on one line when it may take only one", () => {
    expect(breakLines("Wie schnell die Tablette zergeht", 1))
      .toEqual(["Wie schnell die Tablette zergeht"]);
  });

  // The break which leaves the two lines as even as possible, so a card does not carry one long
  // line over a lonely word.
  it("breaks at the space which halves the text best", () => {
    expect(breakLines("Wie schnell die Tablette zergeht", 2))
      .toEqual(["Wie schnell die", "Tablette zergeht"]);
  });

  // A word broken without a hyphen reads as a typo on a wall-sized screen.
  it("never breaks inside a word", () => {
    expect(breakLines("Medikamentenabbau", 2)).toEqual(["Medikamentenabbau"]);
  });
});

describe("a text fitted to a width", () => {
  const PIXELS = 10;
  let text: SVGTextElement;

  beforeEach(() => {
    const root = svg("svg");
    document.body.replaceChildren(root);
    text = svg("text", {x: 0, y: 0}, root);
    Object.defineProperty(SVGElement.prototype, "getComputedTextLength", {
      configurable: true,
      value(this: SVGElement): number {
        return (this.textContent ?? "").length * PIXELS;
      },
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(SVGElement.prototype, "getComputedTextLength");
  });

  const lines = (): string[] => [...text.querySelectorAll("tspan")].map(span => span.textContent ?? "");

  it("writes a text which fits on one line, as it is", () => {
    expect(fitText(text, "Die Tablette", 200, 20, 2)).toBe(1);
    expect(lines()).toEqual(["Die Tablette"]);
    expect(text.querySelector("tspan")?.hasAttribute("textLength")).toBe(false);
  });

  // The whole name, on two lines, rather than "Wie schnell die Tablett..." on one.
  it("takes a second line rather than cutting the text off", () => {
    expect(fitText(text, "Wie schnell die Tablette zergeht", 212, 20, 2)).toBe(2);
    expect(lines()).toEqual(["Wie schnell die", "Tablette zergeht"]);
    expect(lines().join(" ")).not.toContain("...");
    const second = text.querySelectorAll("tspan")[1];
    expect(second?.getAttribute("dy")).toBe("20");
    expect(second?.getAttribute("x")).toBe("0");
  });

  // Too wide even on two lines, or a single word: squeezed to the width and still all there.
  it("squeezes a line which is still too wide, and keeps every character", () => {
    expect(fitText(text, "Medikamentenabbaugeschwindigkeit", 212, 20, 2)).toBe(1);
    expect(lines()).toEqual(["Medikamentenabbaugeschwindigkeit"]);
    expect(text.querySelector("tspan")?.getAttribute("textLength")).toBe("212.0");
  });

  it("keeps to one line where it may take only one", () => {
    expect(fitText(text, "101 ml/min, normal und mehr", 212, 0)).toBe(1);
    expect(text.querySelector("tspan")?.getAttribute("textLength")).toBe("212.0");
  });

  // Nothing rendered yet: the caller has to fit the text again once there is.
  it("says so when nothing can be measured", () => {
    Reflect.deleteProperty(SVGElement.prototype, "getComputedTextLength");
    expect(fitText(text, "Die Tablette", 212, 20, 2)).toBe(0);
    expect(lines()).toEqual(["Die Tablette"]);
  });

  it("writes nothing for an empty text, which is fitted", () => {
    expect(fitText(text, "", 212, 20, 2)).toBe(1);
    expect(text.childNodes.length).toBe(0);
  });
});
