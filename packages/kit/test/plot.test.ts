/**
 * The column of labels at the end of the courses of a plot.
 *
 * Which course is which is read from where its label stands, so the labels follow the courses:
 * one above each point, in the order the points are in, and pushed apart where two courses have
 * run into each other.
 */
import {describe, expect, it} from "vitest";
import {labelColumn} from "../src/plot.ts";

/** The room a plot gives its labels, with a line of 19 between them. */
const ROOM = {top: 100, bottom: 400} as const;
const GAP = 19;

describe("the labels at the end of the courses", () => {
  it("leaves them where they are while the courses are apart", () => {
    expect(labelColumn([150, 220, 300], ROOM, GAP)).toEqual([150, 220, 300]);
  });

  // The courses of a drug run into each other as it leaves the body, and the labels then stood
  // along the three curves rather than above them.
  it("pushes them apart upwards, so each one stays above the point it belongs to", () => {
    expect(labelColumn([300, 304, 306], ROOM, GAP)).toEqual([262, 281, 300]);
  });

  // The labels of a block are read as one thing, and a curve through the lowest of them is a
  // curve through the block: the point which belongs to the highest label is what the whole
  // block stands above, and not the one belonging to the lowest.
  it("stands a block of them above the highest of the points in it", () => {
    const wanted = [716, 723, 724];
    const placed = labelColumn(wanted, {top: 100, bottom: 800}, GAP);
    expect(placed).toEqual([678, 697, 716]);
    for (const y of placed) expect(y).toBeLessThanOrEqual(Math.min(...wanted));
  });

  it("keeps them in the order of the points they belong to", () => {
    const placed = labelColumn([306, 300, 304], ROOM, GAP);
    expect(placed[1]).toBeLessThan(placed[2] ?? 0);
    expect(placed[2]).toBeLessThan(placed[0] ?? 0);
  });

  it("holds the lowest of them inside the room", () => {
    expect(labelColumn([420], ROOM, GAP)).toEqual([400]);
  });

  // A column too tall for the plot is pushed back down from the top, where the labels are as
  // far apart as the room allows and no further.
  it("holds a column taller than the room inside it, from the top", () => {
    expect(labelColumn([398, 399, 400], {top: 380, bottom: 400}, GAP)).toEqual([380, 399, 400]);
  });
});
