// @vitest-environment jsdom
/**
 * That the kit draws.
 *
 * This is what the example is for: the two real table applications of the other repositories
 * are the kit's other callers, and neither of them is here to say whether a change to the
 * panel, the band or the page a table opens with still puts anything on the glass. A kit which
 * type-checks can draw nothing at all, so the example is started on a surface of its own and
 * the furniture is read back off it.
 *
 * It is not an eye: nothing here says whether the drawing is any good, only that every piece of
 * it is there. The surface is driven by the mouse, `?tuio=off`, because a tracker is a socket
 * and this is a page in a jar.
 */

import {createVoice, LEVELS, LOCALES} from "@tui-core/kit";
import type {TableHost} from "@tui-core/kit";
import {describe, expect, it} from "vitest";
import {startExample} from "../src/app.ts";

/** A surface, a scene and a corner for the furniture, as a page of the application has them. */
function hostOn(locale: "en" | "de" | "es", level: "child" | "adult" | "expert"): TableHost {
  document.body.innerHTML =
    `<main id="surface"><svg id="scene"></svg><div id="chrome"></div></main>`;
  return {
    surface: document.getElementById("surface") as HTMLElement,
    scene: document.getElementById("scene") as unknown as SVGSVGElement,
    chrome: document.getElementById("chrome") as HTMLElement,
    // The mouse drives it: a tracker is a socket, and this page is in a jar.
    parameters: new URLSearchParams("tuio=off"),
    markerIds: [],
    voice: createVoice(locale, level),
    title: "The example table",
    mark: {picture: "clock", color: "#007c78"},
    individual: {age: 35, sex: "female", weight: 70, height: 170},
    assets: new URL("http://localhost/assets/"),
    progress: () => undefined,
    choose: () => undefined,
    back: () => undefined,
    reset: () => undefined,
  };
}

/** The frame the table draws on, which it asks for rather than drawing at once. */
async function drawn(): Promise<void> {
  await new Promise(done => setTimeout(done, 80));
}

describe("the example on a surface", () => {
  it("puts the band, the panel, the notes, the quiz and the page it opens with on the glass",
    async () => {
      await startExample(hostOn("en", "adult"));
      await drawn();

      // The panel at the edge: the title of the table, the sentence about what it is showing,
      // and a legend with one row per object.
      const panel = document.querySelector(".edge--near");
      expect(panel).not.toBeNull();
      expect(panel?.querySelector("h1")?.textContent ?? "").toContain("example");
      expect(document.querySelectorAll(".legend li").length).toBe(2);
      expect(document.querySelector(".reading")?.textContent ?? "")
        .toContain("Nothing is on the surface");
      // Nothing is on the table, so the hint says how to drive it without a tracker.
      expect((document.querySelector(".hint")?.textContent ?? "").length).toBeGreaterThan(20);

      // The band of numbers at the top edge, one column per number this table works out.
      expect(document.querySelectorAll(".band--top .stat").length).toBe(2);

      // The quiz, and the button which puts the table back the way it opened, in the corner.
      expect(document.querySelector(".table-foot .quiz-button")).not.toBeNull();
      expect(document.querySelector(".table-foot .reset")).not.toBeNull();

      // The page the table opens with: what it is, and what each object changes.
      expect(document.querySelector(".brief-sheet")).not.toBeNull();
      expect(document.querySelectorAll(".brief-object").length).toBe(2);
      // Each object carries the light bulb which opens what it is about.
      expect(document.querySelectorAll(".brief-more").length).toBe(2);

      // The note behind an element, which a finger at rest opens.
      expect(document.querySelector(".info-note")).not.toBeNull();
      expect(document.querySelectorAll("#chrome [data-info]").length).toBeGreaterThan(2);

      // The drawing itself, laid out in the pixels of the surface rather than of the window.
      expect(document.querySelector(".layer--example")).not.toBeNull();
      expect(document.getElementById("scene")?.getAttribute("viewBox") ?? "")
        .toMatch(/^0 0 \d/u);
    });

  it("draws in every language and at every level, which is what a switch of the panel does",
    async () => {
      for (const locale of LOCALES) {
        for (const level of LEVELS) {
          await startExample(hostOn(locale, level));
          await drawn();
          const what = `${locale} ${level}`;
          expect(document.querySelectorAll(".legend li").length, what).toBe(2);
          expect(document.querySelectorAll(".band--top .stat").length, what).toBe(2);
          expect((document.querySelector(".reading")?.textContent ?? "").length, what)
            .toBeGreaterThan(20);
        }
      }
    }, 30000);
});
