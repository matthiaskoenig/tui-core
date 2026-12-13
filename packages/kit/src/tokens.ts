/**
 * The objects on the surface: a ring around each one with a picture of what it is inside it,
 * and a card above it with its name and its value. A table is read from one side, so the card
 * always stands upright: a card at an angle reads as a mistake.
 */

import {ABSOLUTE_SPAN, angleForValue, roleForMarker} from "@tui-core/input";
import type {TableSnapshot, TableToken, TokenRole} from "@tui-core/input";
import {clamp, describeArc} from "./format.js";
import {fitText} from "./fit.js";
import {createGlyph} from "./glyph.js";
import type {Glyph, TokenGlyph} from "./glyph.js";
import {createMirror} from "./mirror.js";
import type {MirroredObject} from "./mirror.js";
import type {Voice} from "./voice.js";
import {attributes, svg} from "./svg.js";
import type {Viewport} from "./types.js";

const RING_RADIUS = 58;
const CARD_WIDTH = 236;
/** The height of a card whose title takes one line. A title of two lines adds `TITLE_LINE`. */
const CARD_HEIGHT = 88;
/** How far the second line of a title is set below the first. */
const TITLE_LINE = 20;
/** How wide a line on a card may be: the card less a margin on either side. */
const CARD_LINE = CARD_WIDTH - 24;
/** The outer stop of the dial, in degrees from the detent at the top. */
const STOP = ABSOLUTE_SPAN * 180;
/**
 * How thick the band of an object is drawn: a thread where the object stands at its baseline,
 * and the full band where it has been turned as far as it goes.
 */
export const BAND = {thin: 6, thick: 18} as const;

/**
 * How an object reads on the table. A `dial` carries its value in its angle and gets the arc and
 * the detent; a `plain` object carries it in its position, where an arc would be a lie; an
 * `unassigned` object is one whose marker no role claims.
 */
export type TokenCardKind = "dial" | "plain" | "unassigned";

interface CardText {
  readonly title: string;
  readonly value: string;
  readonly note: string;
  /** The picture inside the ring: what this object is, and where it stands in its range. */
  readonly glyph?: TokenGlyph;
  /** The sentence a finger resting on the object opens, empty when there is none. */
  readonly info?: string;
}

/** The card of an object which carries its value in its angle. */
export interface DialCard extends CardText {
  readonly kind: "dial";
  /**
   * The value as this card writes it at the reference of its role, the model without the
   * object. Whether the object changed anything is read off the value the visitor reads, so a
   * dial turned a hair off its detent which still writes "4.0 mg" says that nothing changed.
   */
  readonly reference: string;
}

/** The card of an object which carries its value in its position, or of no role at all. */
export interface PlainCard extends CardText {
  readonly kind: "plain" | "unassigned";
}

export type TokenCard = DialCard | PlainCard;

export interface TokenLayerUpdate {
  readonly snapshot: TableSnapshot;
  readonly roles: readonly TokenRole[];
  readonly viewport: Viewport;
  /** What this object says on its card, which only the application knows. */
  readonly card: (token: TableToken, role: TokenRole | undefined) => TokenCard;
}

export interface TokenLayer {
  update(state: TokenLayerUpdate): void;
}

/** The span of the dial of a role, in degrees from the detent. */
export function trackSpan(role: TokenRole | undefined): {start: number; end: number} {
  if (role === undefined || role.mode === "relative") return {start: -STOP, end: STOP};
  const degrees = (value: number): number => angleForValue(role, value) * 180 / Math.PI;
  return {start: degrees(role.min), end: degrees(role.max)};
}

/** The band of an object: where it starts, where it ends, how thick it is, and which way. */
export interface TokenBand {
  /** The baseline of the role, in degrees from the detent: where the band starts. */
  readonly from: number;
  /** Where the object stands now, in degrees from the detent: where the band ends. */
  readonly to: number;
  /** How thick the band is drawn, from `BAND.thin` at the baseline to `BAND.thick` at the stop. */
  readonly width: number;
  /** Whether the object was turned up from its baseline, which is what makes the band red. */
  readonly rising: boolean;
}

/**
 * The band an object wears while it is turned: from the value of the model without it to the
 * value it carries now. It starts at the detent for every object whose reference sits there,
 * and at the end of the track for one whose reference is an end of its range, like an
 * impairment which cannot be better than healthy. The further the object has been turned from
 * that baseline the thicker the band is drawn, so a visitor reads how far every object on the
 * table has been moved, and in which direction, without reading a single number.
 */
export function bandOf(role: TokenRole | undefined, degrees: number): TokenBand {
  const to = clamp(degrees, -STOP, STOP);
  const from = role === undefined || role.mode !== "absolute"
    ? 0
    : clamp(angleForValue(role, role.reference) * 180 / Math.PI, -STOP, STOP);
  const reach = Math.max(Math.abs(STOP - from), Math.abs(-STOP - from));
  const change = reach <= 0 ? 0 : (to - from) / reach;
  return {
    from, to, rising: change >= 0,
    width: BAND.thin + (BAND.thick - BAND.thin) * Math.min(1, Math.abs(change)),
  };
}

/** Which way an object changed what its card says: up, down, or not at all. */
export type TokenChange = "up" | "down" | "none";

/**
 * The change an object wears, as its band and as the arrow beside its value. It follows the
 * value the visitor reads rather than the angle of the object: a dial a degree off its detent
 * writes the value it writes at its reference, and an arrow pointing down beside an unchanged
 * "4.0 mg" contradicts the number it stands next to. So an object whose card writes its
 * reference wears nothing, however far it stands from the detent, and one whose card writes
 * anything else points the way it was turned. Only a dial changes anything this way.
 */
export function changeOf(card: TokenCard, band: TokenBand): TokenChange {
  if (card.kind !== "dial" || card.value === card.reference) return "none";
  return band.rising ? "up" : "down";
}

/** The arrow written beside a value, held to it by a thin space. */
export function arrowOf(change: TokenChange): string {
  return change === "up" ? "\u2191\u2009" : change === "down" ? "\u2193\u2009" : "";
}

function trackOf(role: TokenRole | undefined): string {
  const {start, end} = trackSpan(role);
  return Math.abs(end - start) < 0.5 ? "" : describeArc(0, 0, RING_RADIUS, start, end);
}

interface TokenElements {
  readonly group: SVGGElement;
  readonly ring: SVGCircleElement;
  readonly track: SVGPathElement;
  readonly arc: SVGPathElement;
  readonly detent: SVGLineElement;
  readonly pointer: SVGLineElement;
  readonly glyph: Glyph;
  readonly badge: SVGCircleElement;
  readonly marker: SVGTextElement;
  readonly card: SVGGElement;
  readonly plate: SVGRectElement;
  readonly title: SVGTextElement;
  readonly value: SVGTextElement;
  readonly note: SVGTextElement;
  /** What the lines of the card were last fitted to, so a card is measured only when it changes. */
  readonly fitted: {title: string; value: string; note: string; lines: number};
}

function buildToken(parent: SVGGElement): TokenElements {
  const group = svg("g", {class: "token"}, parent);
  const ring = svg("circle", {class: "token-ring", r: RING_RADIUS}, group);
  const track = svg("path", {class: "token-track", d: ""}, group);
  const arc = svg("path", {class: "token-arc", d: "", "stroke-width": BAND.thin}, group);
  const detent = svg("line", {
    class: "token-detent", x1: 0, y1: -RING_RADIUS - 9, x2: 0, y2: -RING_RADIUS + 9,
  }, group);
  const pointer = svg("line", {
    class: "token-pointer", x1: 0, y1: -14, x2: 0, y2: -RING_RADIUS + 10,
  }, group);
  const glyph = createGlyph(group);
  // The number of the marker is printed on the object itself, so it sits at the foot of the
  // ring where it names the object without covering its picture.
  const badge = svg("circle", {class: "token-badge", cx: 0, cy: RING_RADIUS, r: 15}, group);
  const marker = svg("text", {class: "token-marker", x: 0, y: RING_RADIUS + 6}, group);
  const card = svg("g", {class: "token-card"}, group);
  const plate = svg("rect", {
    class: "card", x: -CARD_WIDTH / 2, y: -CARD_HEIGHT, width: CARD_WIDTH, height: CARD_HEIGHT, rx: 14,
  }, card);
  const title = svg("text", {class: "card-title", x: 0, y: -CARD_HEIGHT + 24}, card);
  const value = svg("text", {class: "card-value", x: 0, y: -CARD_HEIGHT + 56}, card);
  const note = svg("text", {class: "card-note", x: 0, y: -CARD_HEIGHT + 76}, card);
  return {
    group, ring, track, arc, detent, pointer, glyph, badge, marker, card, plate, title, value,
    note, fitted: {title: "", value: "", note: "", lines: 0},
  };
}

/**
 * Writes the three lines of a card and sizes the card to them. The name of an object is the one
 * line which may take two, because it is the line a visitor reads first and the one German makes
 * longest; the card grows by a line downwards from its top for it. A value or a note which is
 * too wide is squeezed to the card. A line is measured only when its text changes, since
 * measuring text lays out the page, and a card is written every frame.
 */
function writeCard(visual: TokenElements, title: string, value: string, note: string): number {
  const fitted = visual.fitted;
  if (fitted.title !== title || fitted.lines === 0) {
    fitted.lines = fitText(visual.title, title, CARD_LINE, TITLE_LINE, 2);
    fitted.title = title;
  }
  if (fitted.value !== value) {
    if (fitText(visual.value, value, CARD_LINE, 0) > 0) fitted.value = value;
  }
  if (fitted.note !== note) {
    if (fitText(visual.note, note, CARD_LINE, 0) > 0) fitted.note = note;
  }
  const extra = Math.max(0, fitted.lines - 1) * TITLE_LINE;
  const height = CARD_HEIGHT + extra;
  attributes(visual.plate, {y: -height, height});
  visual.title.setAttribute("y", String(-height + 24));
  visual.value.setAttribute("y", String(-height + 56 + extra));
  visual.note.setAttribute("y", String(-height + 76 + extra));
  return height;
}

/**
 * The objects of a table. `table` is the application they belong to: with it the layer tells
 * whatever embeds the table what is on the surface, which is how the TUIO simulator draws an
 * object as the thing it stands for.
 */
export function createTokenLayer(
  parent: SVGSVGElement, table?: {readonly voice: Voice; readonly title: string},
): TokenLayer {
  const root = svg("g", {class: "layer layer--tokens"}, parent);
  const touches = svg("g", {class: "layer layer--touches"}, root);
  const elements = new Map<number, TokenElements>();
  const touchElements = new Map<number, SVGCircleElement>();
  const mirror = table === undefined ? null : createMirror(table.voice, table.title);

  const describeToken = (token: TableToken, state: TokenLayerUpdate): MirroredObject => {
    let visual = elements.get(token.sessionId);
    if (visual === undefined) {
      visual = buildToken(root);
      elements.set(token.sessionId, visual);
    }
    const x = token.x * state.viewport.width;
    const y = token.y * state.viewport.height;
    visual.group.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    visual.marker.textContent = String(token.marker);

    const role = roleForMarker(state.roles, token.marker);
    const card = state.card(token, role);
    // The pointer shows where the object really is; the arc stops where its range does.
    const degrees = (token.angle > Math.PI ? token.angle - Math.PI * 2 : token.angle) * 180 / Math.PI;
    visual.pointer.setAttribute("transform", `rotate(${degrees.toFixed(1)})`);
    const dial = card.kind === "dial";
    // The band of the change: red where the object was turned up and blue where it was turned
    // down, and as thick as the change from the baseline is large. An object which changed
    // nothing the visitor can read wears none at all, which is how a table says that what is on
    // it is the body at rest.
    const band = bandOf(role, degrees);
    const change = changeOf(card, band);
    visual.arc.setAttribute("d", change === "none" || band.to === band.from
      ? "" : describeArc(0, 0, RING_RADIUS, band.from, band.to));
    visual.arc.setAttribute("stroke-width", band.width.toFixed(1));
    visual.arc.setAttribute("class",
      `token-arc ${band.rising ? "token-arc--up" : "token-arc--down"}`);
    // The track covers the values the role really has. A role whose reference is one end of its
    // range, like an impairment that cannot be better than healthy, gets half a dial and the
    // other half of the ring stays empty instead of promising a value that does not exist.
    visual.track.setAttribute("d", !dial ? "" : trackOf(role));
    visual.detent.setAttribute("opacity", dial ? "1" : "0");
    // The table is read from one side, so the card stands upright wherever the object is, and
    // it stays on the table: an object at the top edge carries its card below it, and one at
    // the side has it pushed back in rather than drawn off the glass.
    // Which way the object changed things is written beside its value as well as drawn in the
    // colour of the band, because red and blue alone are no answer for a visitor who cannot
    // tell the two apart.
    const height = writeCard(visual, card.title, arrowOf(change) + card.value, card.note);
    const above = y - RING_RADIUS - 16 - height > 0;
    const shift = clamp(
      x, CARD_WIDTH / 2 + 12, Math.max(CARD_WIDTH / 2 + 12, state.viewport.width - CARD_WIDTH / 2 - 12),
    ) - x;
    visual.card.setAttribute("transform", above
      ? `translate(${shift.toFixed(1)} ${-RING_RADIUS - 16})`
      : `translate(${shift.toFixed(1)} ${RING_RADIUS + 16 + height})`);
    visual.glyph.update(card.glyph);
    visual.ring.setAttribute("class",
      card.kind === "unassigned" ? "token-ring token-ring--unassigned" : "token-ring");
    visual.plate.setAttribute("class",
      card.kind === "unassigned" ? "card card--unassigned" : "card");
    // A finger which rests on an object opens the sentence behind it, like one on a panel.
    if (card.info === undefined || card.info === "") visual.group.removeAttribute("data-info");
    else visual.group.setAttribute("data-info", card.info);
    return {
      marker: token.marker, session: token.sessionId, kind: card.kind, title: card.title,
      value: card.value, note: card.note,
      ...(card.glyph === undefined ? {} : {glyph: {kind: card.glyph.kind, level: card.glyph.level}}),
    };
  };

  return {
    update(state: TokenLayerUpdate): void {
      const mirrored: MirroredObject[] = [];
      for (const token of state.snapshot.tokens.values()) {
        mirrored.push(describeToken(token, state));
      }
      mirror?.post(mirrored.sort((left, right) => left.marker - right.marker));
      for (const [sessionId, visual] of elements) {
        if (state.snapshot.tokens.has(sessionId)) continue;
        visual.group.remove();
        elements.delete(sessionId);
      }
      for (const pointer of state.snapshot.pointers.values()) {
        let circle = touchElements.get(pointer.sessionId);
        if (circle === undefined) {
          circle = svg("circle", {class: "touch", r: 26}, touches);
          touchElements.set(pointer.sessionId, circle);
        }
        attributes(circle, {
          cx: (pointer.x * state.viewport.width).toFixed(1),
          cy: (pointer.y * state.viewport.height).toFixed(1),
        });
      }
      for (const [sessionId, circle] of touchElements) {
        if (state.snapshot.pointers.has(sessionId)) continue;
        circle.remove();
        touchElements.delete(sessionId);
      }
    },
  };
}
