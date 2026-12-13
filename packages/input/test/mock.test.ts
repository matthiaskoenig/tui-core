// @vitest-environment jsdom
import {beforeEach, describe, expect, it} from "vitest";
import {createMockTableInput, surfaceFraction} from "../src/mock.ts";
import type {TableSnapshot} from "../src/types.ts";

let element: HTMLElement;

beforeEach(() => {
  document.body.innerHTML = "<div id=\"surface\" style=\"width:1000px;height:500px\"></div>";
  element = document.getElementById("surface") as HTMLElement;
  element.getBoundingClientRect = () => ({
    x: 0, y: 0, left: 0, top: 0, right: 1000, bottom: 500, width: 1000, height: 500,
    toJSON: () => ({}),
  });
});

function pointerEvent(type: string, clientX: number, clientY: number, pointerId = 1): Event {
  const event = new Event(type, {bubbles: true}) as Event & Record<string, unknown>;
  Object.assign(event, {clientX, clientY, pointerId, button: 0, buttons: 1});
  return event;
}

function keyEvent(key: string): Event {
  const event = new Event("keydown", {bubbles: true}) as Event & Record<string, unknown>;
  Object.assign(event, {key});
  return event;
}

describe("the digit keys of the mock", () => {
  it("put the object of that number down where the markers are the numbers", () => {
    const input = createMockTableInput({element, markers: [1, 2, 3, 4]});
    input.connect();
    document.dispatchEvent(keyEvent("3"));
    expect([...input.snapshot.tokens.values()].map(token => token.marker)).toEqual([3]);
  });

  // A table which was given the ids of the markers of a real one is driven by the place of an
  // object in that list: 11 and 12 are no keys of a laptop, and they are objects 5 and 6.
  it("put the nth object down where the markers are the ids of a table", () => {
    const input = createMockTableInput({element, markers: [1, 3, 5, 6, 11, 12]});
    input.connect();
    for (const key of ["2", "5", "6"]) document.dispatchEvent(keyEvent(key));
    expect([...input.snapshot.tokens.values()].map(token => token.marker)).toEqual([3, 11, 12]);
  });

  it("put nothing down for a key no object of the table has", () => {
    const input = createMockTableInput({element, markers: [1, 2]});
    input.connect();
    for (const key of ["0", "3", "9"]) document.dispatchEvent(keyEvent(key));
    expect(input.snapshot.tokens.size).toBe(0);
  });
});

describe("createMockTableInput", () => {
  it("reports itself connected on the mouse", () => {
    const input = createMockTableInput({element, markers: [1, 2, 3, 4]});
    input.connect();
    expect(input.status.state).toBe("connected");
    expect(input.status.source).toMatch(/mouse/i);
  });

  it("places, moves, turns and lifts a token", () => {
    const input = createMockTableInput({element, markers: [1, 2, 3, 4]});
    const seen: TableSnapshot[] = [];
    input.subscribe(snapshot => seen.push(snapshot));
    input.connect();

    const placed = input.place(2, 0.25, 0.5);
    expect(input.snapshot.tokens.get(placed)).toMatchObject({marker: 2, x: 0.25, y: 0.5, angle: 0});

    element.dispatchEvent(pointerEvent("pointerdown", 250, 250));
    element.dispatchEvent(pointerEvent("pointermove", 500, 125));
    expect(input.snapshot.tokens.get(placed)).toMatchObject({x: 0.5, y: 0.25});
    element.dispatchEvent(pointerEvent("pointerup", 500, 125));

    const wheel = new Event("wheel", {bubbles: true}) as Event & Record<string, unknown>;
    Object.assign(wheel, {clientX: 500, clientY: 125, deltaY: 100});
    element.dispatchEvent(wheel);
    expect(input.snapshot.tokens.get(placed)?.turn).toBeGreaterThan(0);

    input.lift(placed);
    expect(input.snapshot.tokens.size).toBe(0);
    expect(seen.length).toBeGreaterThan(3);
  });

  it("turns in both directions and crosses the 2 pi boundary", () => {
    const input = createMockTableInput({element, markers: [1]});
    input.connect();
    const placed = input.place(1, 0.5, 0.5);
    for (let step = 0; step < 40; step++) {
      const wheel = new Event("wheel", {bubbles: true}) as Event & Record<string, unknown>;
      Object.assign(wheel, {clientX: 500, clientY: 250, deltaY: -100});
      element.dispatchEvent(wheel);
    }
    const turned = input.snapshot.tokens.get(placed);
    expect(turned?.turn).toBeLessThan(-Math.PI);
    expect(turned?.angle).toBeGreaterThanOrEqual(0);
    expect(turned?.angle).toBeLessThan(Math.PI * 2);
  });

  it("ignores a lift of a session that is not on the surface", () => {
    const input = createMockTableInput({element, markers: [1]});
    input.connect();
    expect(() => input.lift(123)).not.toThrow();
    expect(input.snapshot.tokens.size).toBe(0);
  });
});

/**
 * A phone held upright, 390 by 844, whose surface the kit turns a quarter: the surface is 844
 * by 390 in its own pixels and its top edge runs down the right side of the glass.
 */
function turn(surface: HTMLElement): void {
  surface.style.transform = "matrix(0, 1, -1, 0, 390, 0)";
  Object.defineProperty(surface, "offsetWidth", {value: 844, configurable: true});
  Object.defineProperty(surface, "offsetHeight", {value: 390, configurable: true});
  surface.getBoundingClientRect = () => ({
    x: 0, y: 0, left: 0, top: 0, right: 390, bottom: 844, width: 390, height: 844,
    toJSON: () => ({}),
  });
}

describe("a surface turned a quarter", () => {
  it("is read across, so a finger lands where the table drew what it touches", () => {
    turn(element);
    // The top right corner of the glass is the top left corner of the surface, and the bottom
    // left corner of the glass is its bottom right.
    expect(surfaceFraction(element, 390, 0)).toEqual({x: 0, y: 0});
    expect(surfaceFraction(element, 0, 844)).toEqual({x: 1, y: 1});
    const middle = surfaceFraction(element, 97.5, 211);
    expect(middle.x).toBeCloseTo(0.25, 9);
    expect(middle.y).toBeCloseTo(0.75, 9);
  });

  it("places and drags an object in the pixels of the surface", () => {
    turn(element);
    const input = createMockTableInput({element, markers: [1]});
    input.connect();
    element.dispatchEvent(pointerEvent("pointermove", 195, 422));
    element.dispatchEvent(pointerEvent("pointerup", 195, 422));
    document.dispatchEvent(keyEvent("1"));
    const [placed] = [...input.snapshot.tokens.values()];
    expect(placed?.x).toBeCloseTo(0.5, 9);
    expect(placed?.y).toBeCloseTo(0.5, 9);
    // 60 pixels down the glass is 60 pixels along the surface, which is inside the reach of a
    // grab: the object follows the pointer rather than a finger appearing beside it.
    element.dispatchEvent(pointerEvent("pointerdown", 195, 482));
    element.dispatchEvent(pointerEvent("pointermove", 195, 633));
    const [moved] = [...input.snapshot.tokens.values()];
    expect(moved?.x).toBeCloseTo(0.75, 9);
    expect(moved?.y).toBeCloseTo(0.5, 9);
    expect(input.snapshot.pointers.size).toBe(0);
  });

  // A screen of the table lies in the surface and is not turned itself: it is the surface which
  // is, and the screen is read through it.
  it("reads a screen inside the surface through the turn of the surface", () => {
    element.innerHTML = "<div id=\"screen\"></div>";
    const screen = document.getElementById("screen") as HTMLElement;
    turn(element);
    Object.defineProperty(screen, "offsetWidth", {value: 844, configurable: true});
    Object.defineProperty(screen, "offsetHeight", {value: 390, configurable: true});
    screen.getBoundingClientRect = element.getBoundingClientRect;
    expect(surfaceFraction(screen, 390, 0)).toEqual({x: 0, y: 0});
    expect(surfaceFraction(screen, 0, 844)).toEqual({x: 1, y: 1});
  });

  it("is read as it is where it is not transformed", () => {
    expect(surfaceFraction(element, 250, 400)).toEqual({x: 0.25, y: 0.8});
  });
});
