/**
 * What the example application says, and what its two objects are.
 *
 * The example is the second caller of the kit, so this is also where the three languages and the
 * three levels are held to their word: a phrase which says nothing of its own to a child or to
 * an expert falls back to the adult, which is a fallback and not a hole, and a table whose words
 * were only ever written in English is a kit nobody can show.
 */

import {createVoice, LEVELS, LOCALES, say} from "@tui-core/kit";
import type {Named, Phrase} from "@tui-core/kit";
import {roleForMarker, rolesOn, valuesFromTokens} from "@tui-core/input";
import type {TableToken} from "@tui-core/input";
import {describe, expect, it} from "vitest";
import {
  DIAL_MARKER, EXAMPLE_MARKERS, exampleRoles, exampleStats, PROBE_MARKER,
} from "../src/app.ts";
import {EXAMPLE_TEXT} from "../src/text.ts";

/** Every level of an explanatory phrase is written out, rather than falling back to the adult. */
function levelled(phrase: Phrase, what: string): void {
  expect(typeof phrase, what).toBe("object");
  if (typeof phrase === "string") return;
  for (const level of LEVELS) {
    expect(phrase[level], `${what} ${level}`).toBeTypeOf("string");
    expect((phrase[level] ?? "").length, `${what} ${level}`).toBeGreaterThan(20);
  }
}

/** A name and a sentence, at every level, for an object or a number of the band. */
function named(words: Named, what: string): void {
  for (const level of LEVELS) {
    expect(say(words.label, level).length, `${what} label ${level}`).toBeGreaterThan(3);
  }
  levelled(words.info, `${what} info`);
}

describe("the words of the example", () => {
  it("says everything in English, German and Spanish", () => {
    expect(Object.keys(EXAMPLE_TEXT)).toEqual([...LOCALES]);
  });

  it("says what the table is, and what to try, at all three levels", () => {
    for (const locale of LOCALES) {
      const copy = EXAMPLE_TEXT[locale];
      expect(copy.title.length, locale).toBeGreaterThan(3);
      expect(copy.loading.length, locale).toBeGreaterThan(3);
      levelled(copy.about, `${locale} about`);
      expect(copy.tries.length, locale).toBe(2);
      for (const [index, entry] of copy.tries.entries()) {
        levelled(entry, `${locale} try ${index}`);
      }
      for (const key of ["dial", "probe"] as const) {
        levelled(copy.notes[key], `${locale} note ${key}`);
      }
    }
  });

  it("names every object and every number, in every language and at every level", () => {
    for (const locale of LOCALES) {
      for (const level of LEVELS) {
        const voice = createVoice(locale, level);
        const roles = exampleRoles(voice);
        expect(roles.map(role => role.id), `${locale} ${level}`).toEqual(["dial", "probe"]);
        for (const role of roles) {
          expect(role.label.length, `${locale} ${level} ${role.id}`).toBeGreaterThan(3);
          expect(role.description.length, `${locale} ${level} ${role.id}`).toBeGreaterThan(20);
          // The background behind the light bulb of the page the table opens with.
          expect((role.background ?? "").length, `${locale} ${level} ${role.id}`)
            .toBeGreaterThan(20);
        }
        const stats = exampleStats(voice);
        expect(stats.map(stat => stat.id), `${locale} ${level}`).toEqual(["angle", "distance"]);
        for (const stat of stats) {
          expect(stat.label.length, `${locale} ${level} ${stat.id}`).toBeGreaterThan(3);
          expect((stat.info ?? "").length, `${locale} ${level} ${stat.id}`).toBeGreaterThan(20);
        }
      }
    }
  });

  it("writes out every level of every object and every number", () => {
    for (const locale of LOCALES) {
      const copy = EXAMPLE_TEXT[locale];
      for (const key of ["dial", "probe"] as const) {
        named(copy.roles[key], `${locale} role ${key}`);
        levelled(copy.roles[key].more ?? "", `${locale} role ${key} more`);
      }
      for (const key of ["angle", "distance"] as const) {
        named(copy.stats[key], `${locale} stat ${key}`);
      }
    }
  });

  it("asks the same three questions in the same order in all three languages", () => {
    const ids = ["angle", "distance", "marker"];
    for (const locale of LOCALES) {
      const quiz = EXAMPLE_TEXT[locale].quiz;
      expect(quiz.map(question => question.id), locale).toEqual(ids);
      for (const question of quiz) {
        expect(question.ask.length, `${locale} ${question.id}`).toBeGreaterThan(10);
        expect(question.choices.length, `${locale} ${question.id}`).toBe(3);
        expect(question.choices.map(choice => choice.id), `${locale} ${question.id}`)
          .toContain(question.answer);
        expect(question.because.length, `${locale} ${question.id}`).toBeGreaterThan(20);
        expect((question.tryIt ?? "").length, `${locale} ${question.id}`).toBeGreaterThan(10);
        for (const choice of question.choices) {
          expect(choice.label.length, `${locale} ${question.id} ${choice.id}`).toBeGreaterThan(3);
        }
      }
    }
  });

  it("says what the table is doing, whatever is on the surface", () => {
    for (const locale of LOCALES) {
      const reading = EXAMPLE_TEXT[locale].reading;
      const facts = {angle: "42", distance: "31.4%"};
      expect(reading({...facts, dial: true, probe: true}), locale).toContain("42");
      expect(reading({...facts, dial: true, probe: true}), locale).toContain("31.4%");
      // Nothing on the surface is a sentence of its own, and it names no number.
      const nothing = reading({...facts, dial: false, probe: false});
      expect(nothing.length, locale).toBeGreaterThan(20);
      expect(nothing, locale).not.toContain("42");
      expect(reading({...facts, dial: true, probe: false}), locale).not.toContain("31.4%");
    }
  });
});

/** An object on the surface, at a place and at an angle. */
function token(sessionId: number, marker: number, x: number, y: number, angle = 0): TableToken {
  return {sessionId, marker, typeId: 0, x, y, angle, turn: angle, at: 0};
}

describe("the two objects of the example", () => {
  const voice = createVoice("en", "adult");

  it("resolves from the markers of a table numbered from one", () => {
    const roles = exampleRoles(voice);
    expect(EXAMPLE_MARKERS).toEqual([DIAL_MARKER, PROBE_MARKER]);
    expect(roleForMarker(roles, DIAL_MARKER)?.id).toBe("dial");
    expect(roleForMarker(roles, PROBE_MARKER)?.id).toBe("probe");
    expect(roleForMarker(roles, 99)).toBeUndefined();
  });

  it("resolves from the markers a real table carries, in the order of the objects", () => {
    // The pucks of a booth are printed with whatever ids they were printed with, see `?ids=`.
    const roles = rolesOn([21, 22], exampleRoles(voice));
    expect(roles.map(role => [...role.markers])).toEqual([[21], [22]]);
    expect(roleForMarker(roles, 21)?.id).toBe("dial");
    expect(roleForMarker(roles, 22)?.id).toBe("probe");
    expect(roleForMarker(roles, DIAL_MARKER)).toBeUndefined();
  });

  it("reads the dial from its angle and the other object from nothing at all", () => {
    const roles = exampleRoles(voice);
    const dial = roles[0];
    const probe = roles[1];
    expect(dial?.mode).toBe("absolute");
    expect(probe?.mode).toBe("position");
    const tokens = new Map([
      [1, token(1, DIAL_MARKER, 0.3, 0.4, Math.PI / 2)],
      [2, token(2, PROBE_MARKER, 0.8, 0.6, Math.PI / 2)],
    ]);
    const values = valuesFromTokens(roles, tokens);
    // The dial carries a value, and the object which means its position carries none: the
    // distance is the business of the application, not of a dial it does not have.
    expect([...values.keys()]).toEqual(["dial"]);
    expect(values.get("dial")).toBeGreaterThan(0);
  });
});
