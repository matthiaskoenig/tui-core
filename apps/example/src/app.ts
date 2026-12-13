/**
 * The example table: one dial, one object which is read from where it lies, and nothing behind
 * them.
 *
 * It exists so that the kit has a second caller: everything the furniture of a table does - the
 * band of numbers, the panel at the edge, the note behind an element, the quiz in the corner
 * and the voice all of them speak with - is exercised here without a model, an asset or a
 * network. The two quantities it computes are the angle of the dial and the distance between the
 * two objects, which it can work out from the snapshot of the surface alone.
 */

import {
  clamp, createChrome, createInfo, createQuiz, createReadout, createTokenLayer, describeArc,
  driveHint, formatNumber, namedRole, pointerPoints, polarPoint, surfaceViewport, svg,
  tokenPoints, visibleStats, words,
} from "@tui-core/kit";
import type {
  Box, StatDefinition, TableHost, TokenCard, Viewport, Voice,
} from "@tui-core/kit";
import {
  markersOn, openTableInput, roleForMarker, rolesOn, unassignedMarkers, valueFromAngle,
  valuesFromTokens, winningTokens,
} from "@tui-core/input";
import type {
  TableSnapshot, TableStatus, TableToken, TokenRole,
} from "@tui-core/input";
import {EXAMPLE_TEXT} from "./text.ts";

/** The marker of the dial, and the marker of the object which is read from where it lies. */
export const DIAL_MARKER = 1;
export const PROBE_MARKER = 2;

/** The markers this table reads, which the input layer needs before a word is said. */
export const EXAMPLE_MARKERS: readonly number[] = [DIAL_MARKER, PROBE_MARKER];

/** The ends of the dial, in degrees, which is the whole range it is turned over. */
const DIAL_RANGE = {min: -180, max: 180} as const;

/**
 * The two objects of the example, in the words of this visitor.
 *
 * The first reads absolutely, so the way it points is the value it carries and a printed arrow
 * on a real puck points at the number. The second carries its meaning in its position: it has
 * no dial, its angle is never read, and the kit draws it as a plain card.
 */
export function exampleRoles(voice: Voice): readonly TokenRole[] {
  const copy = voice.pick(EXAMPLE_TEXT);
  return [
    namedRole(copy.roles.dial, voice, {
      id: "dial", unit: "°", min: DIAL_RANGE.min, max: DIAL_RANGE.max, reference: 0,
      markers: [DIAL_MARKER],
    }),
    namedRole(copy.roles.probe, voice, {
      id: "probe", unit: "%", min: 0, max: 100, reference: 0, markers: [PROBE_MARKER],
    }, {mode: "position"}),
  ];
}

/** What the band at the top reads: the two numbers this table works out. */
export interface ExampleReadout {
  /** The angle of the dial, in degrees from its mark. */
  readonly angle: number;
  /** How far apart the two objects lie, as a percentage of the diagonal of the surface. */
  readonly distance: number;
}

/** The numbers of the band, in the words of this visitor. */
export function exampleStats(voice: Voice): readonly StatDefinition<ExampleReadout>[] {
  const copy = voice.pick(EXAMPLE_TEXT).stats;
  const stat = (
    id: "angle" | "distance", unit: string, digits: number,
    of: (value: ExampleReadout) => number,
  ): StatDefinition<ExampleReadout> => ({
    id, unit, digits, of,
    label: voice.say(copy[id].label), info: voice.say(copy[id].info),
  });
  return [
    stat("angle", "°", 0, value => value.angle),
    stat("distance", "%", 1, value => value.distance),
  ];
}

/** Where on the surface an object lies, in the pixels of the drawing. */
interface Place {
  readonly x: number;
  readonly y: number;
}

/** What the drawing is given every frame. */
interface SceneState {
  readonly viewport: Viewport;
  readonly angle: number;
  readonly distance: number;
  readonly dial: Place | undefined;
  readonly probe: Place | undefined;
}

interface Scene {
  resize(box: Box): void;
  update(state: SceneState): void;
}

/** The free surface: the panel keeps the near corner, the band the top edge. */
const PANEL = 400;
const BAND = 150;
const MARGIN = 40;

function sceneBox(viewport: Viewport): Box {
  const left = PANEL;
  const top = BAND;
  return {
    x: left, y: top,
    width: Math.max(320, viewport.width - left - MARGIN),
    height: Math.max(240, viewport.height - top - MARGIN),
  };
}

/**
 * The drawing: a gauge which carries the angle of the dial, and a line between the two objects
 * which carries their distance.
 *
 * Both are honest about what they have. The gauge shows a dial which is not on the surface as an
 * empty track rather than as a needle at zero, and the line between the objects is drawn only
 * while there are two of them to draw it between.
 */
function createScene(parent: SVGSVGElement, voice: Voice): Scene {
  const copy = voice.pick(EXAMPLE_TEXT);
  const root = svg("g", {class: "layer layer--example"}, parent);
  const span = svg("g", {}, root);
  const spanLine = svg("path", {
    fill: "none", stroke: "var(--accent)", "stroke-width": 4, "stroke-linecap": "round",
    "stroke-dasharray": "14 10",
  }, span);
  const spanLabel = svg("text", {
    "text-anchor": "middle", "font-size": 26, "font-weight": 650, fill: "var(--accent)",
  }, span);
  const gauge = svg("g", {}, root);
  const track = svg("path", {
    fill: "none", stroke: "var(--line)", "stroke-width": 16, "stroke-linecap": "round",
  }, gauge);
  const arc = svg("path", {
    fill: "none", stroke: "var(--accent)", "stroke-width": 16, "stroke-linecap": "round",
  }, gauge);
  const needle = svg("path", {
    fill: "none", stroke: "var(--ink)", "stroke-width": 6, "stroke-linecap": "round",
  }, gauge);
  const hub = svg("circle", {r: 9, fill: "var(--ink)"}, gauge);
  const value = svg("text", {
    "text-anchor": "middle", "font-size": 76, "font-weight": 700, fill: "var(--ink)",
  }, gauge);
  const name = svg("text", {
    "text-anchor": "middle", "font-size": 24, fill: "var(--ink-dim)",
  }, gauge);
  const empty = svg("text", {
    "text-anchor": "middle", "font-size": 30, fill: "var(--ink-dim)",
  }, root);

  let centre: Place = {x: 0, y: 0};
  let radius = 180;

  return {
    resize(box: Box): void {
      centre = {x: box.x + box.width / 2, y: box.y + box.height / 2};
      radius = clamp(Math.min(box.width, box.height) / 2 - 60, 90, 300);
      gauge.setAttribute("transform", `translate(${centre.x.toFixed(1)} ${centre.y.toFixed(1)})`);
      track.setAttribute("d", describeArc(0, 0, radius, DIAL_RANGE.min, DIAL_RANGE.max));
      value.setAttribute("y", "14");
      name.setAttribute("y", String(radius + 44));
      empty.setAttribute("x", centre.x.toFixed(1));
      empty.setAttribute("y", (centre.y + radius + 100).toFixed(1));
    },
    update(state: SceneState): void {
      const placed = state.dial !== undefined;
      // A dial which is not on the surface is an empty track: a needle at zero would be a
      // reading of an object nobody has put down.
      arc.setAttribute("d", placed ? describeArc(0, 0, radius, 0, state.angle) : "");
      const tip = polarPoint(0, 0, radius - 26, state.angle);
      needle.setAttribute("d", placed ? `M 0 0 L ${tip.x.toFixed(2)} ${tip.y.toFixed(2)}` : "");
      hub.setAttribute("opacity", placed ? "1" : "0.25");
      value.textContent = placed ? `${formatNumber(state.angle, 0)}°` : "-";
      name.textContent = copy.scene.dial;
      // The line between the objects is drawn only while both of them are on the table.
      const both = state.dial !== undefined && state.probe !== undefined;
      span.setAttribute("opacity", both ? "1" : "0");
      if (state.dial !== undefined && state.probe !== undefined) {
        spanLine.setAttribute(
          "d",
          `M ${state.dial.x.toFixed(1)} ${state.dial.y.toFixed(1)} `
          + `L ${state.probe.x.toFixed(1)} ${state.probe.y.toFixed(1)}`);
        spanLabel.setAttribute("x", ((state.dial.x + state.probe.x) / 2).toFixed(1));
        spanLabel.setAttribute("y", ((state.dial.y + state.probe.y) / 2 - 16).toFixed(1));
        spanLabel.textContent =
          `${copy.scene.span} ${formatNumber(state.distance, 1)}%`;
      }
      empty.textContent = state.dial === undefined && state.probe === undefined
        ? copy.scene.nothing
        : "";
    },
  };
}

/** Where a token lies, in the pixels of the drawing rather than as a fraction of the sensor. */
function placeOf(token: TableToken | undefined, viewport: Viewport): Place | undefined {
  if (token === undefined) return undefined;
  return {x: token.x * viewport.width, y: token.y * viewport.height};
}

/**
 * How far apart the two objects lie, as a percentage of the diagonal of the surface. The
 * diagonal and not the width, so that the number runs from 0 to 100 over the whole table and
 * reads the same on a laptop and on the glass of an exhibition.
 */
function distanceOf(
  dial: Place | undefined, probe: Place | undefined, viewport: Viewport,
): number {
  if (dial === undefined || probe === undefined) return 0;
  const diagonal = Math.hypot(viewport.width, viewport.height);
  if (diagonal <= 0) return 0;
  return 100 * Math.hypot(probe.x - dial.x, probe.y - dial.y) / diagonal;
}

/** The card beside an object: what it is, what it carries, and what the table makes of it. */
function cardFor(
  voice: Voice, token: TableToken, role: TokenRole | undefined, readout: ExampleReadout,
): TokenCard {
  const kit = words(voice);
  const copy = voice.pick(EXAMPLE_TEXT);
  if (role === undefined) {
    return {
      kind: "unassigned", title: kit.markerTitle(token.marker), value: kit.noRole,
      note: voice.say(kit.noRoleNote),
    };
  }
  // An object which carries its meaning in its position has no dial, so it is drawn as a plain
  // card: a track and an arc around it would promise a reading which is never taken.
  if (role.mode === "position") {
    return {
      kind: "plain", title: role.label, value: `${formatNumber(readout.distance, 1)} ${role.unit}`,
      note: voice.say(copy.notes.probe), info: role.description,
    };
  }
  const value = valueFromAngle(role, token.angle);
  // The value and its reference are written by one hand, so the card says that nothing changed
  // whenever the visitor reads the same number.
  const written = (of: number): string => `${formatNumber(of, 0)}${role.unit}`;
  return {
    kind: "dial", title: role.label, value: written(value), reference: written(role.reference),
    note: voice.say(copy.notes.dial),
    glyph: {
      kind: "clock",
      level: clamp((value - role.min) / (role.max - role.min), 0, 1),
    },
    info: role.description,
  };
}

/** The example table, on the surface it is handed. */
export async function startExample(host: TableHost): Promise<void> {
  const voice = host.voice;
  const copy = voice.pick(EXAMPLE_TEXT);
  host.progress(copy.loading);

  // The objects of this table, read from the markers this table carries, see `?ids=`.
  const roles = rolesOn(host.markerIds, exampleRoles(voice));
  const surface = host.surface;
  const root = host.scene;
  const scene = createScene(root, voice);
  const readout = createReadout<ExampleReadout>(root, visibleStats(exampleStats(voice), voice));
  const tokenLayer = createTokenLayer(root, host);
  // Three questions about this table, behind the button in the near corner.
  createQuiz(host.chrome, {voice, questions: copy.quiz, table: "example"});
  const chrome = createChrome(host.chrome, {
    mark: host.mark,
    voice,
    onBack: () => host.back(),
    onReset: () => host.reset(),
    onChoose: (group, option) => host.choose(group, option),
  });

  const {input, tracker} = await openTableInput({
    parameters: host.parameters, element: surface,
    markers: markersOn(host.markerIds, EXAMPLE_MARKERS),
  });

  let viewport: Viewport = surfaceViewport();
  let snapshot: TableSnapshot = input.snapshot;
  let status: TableStatus = input.status;
  let frame = 0;

  // The note layer reads the fingers of the tracker out of the snapshot, on the clock of the
  // page, so it is built once there is one.
  createInfo(surface, () => [...pointerPoints(snapshot), ...tokenPoints(snapshot)], voice);

  const render = (): void => {
    frame = 0;
    const winners = winningTokens(roles, snapshot.tokens);
    const dial = placeOf(winners.get("dial"), viewport);
    const probe = placeOf(winners.get("probe"), viewport);
    // The dial is the only object with a value in its angle, so it is the only one the input
    // layer reads one from: a position role is left out of this map by design.
    const values = valuesFromTokens(roles, snapshot.tokens);
    const angle = values.get("dial") ?? 0;
    const distance = distanceOf(dial, probe, viewport);
    const current: ExampleReadout = {angle, distance};

    scene.update({viewport, angle, distance, dial, probe});
    readout.update(current, {angle: 0, distance: 0});
    tokenLayer.update({
      snapshot, roles, viewport,
      card: (token, role) => cardFor(voice, token, role, current),
    });
    chrome.update({
      title: host.title, about: voice.say(copy.about),
      tries: copy.tries.map(entry => voice.say(entry)),
      reading: copy.reading({
        angle: formatNumber(angle, 0), distance: `${formatNumber(distance, 1)}%`,
        dial: dial !== undefined, probe: probe !== undefined,
      }),
      // There is one application here and nothing to go back to, so the panel carries no way
      // out: the button would be a promise this repository does not keep.
      back: false,
      status, roles, notice: "",
      value: role => {
        if (role.mode === "position") return `${formatNumber(distance, 1)} ${role.unit}`;
        const held = values.get(role.id);
        return held === undefined
          ? `- ${role.unit}`
          : `${formatNumber(held, 0)}${role.unit}`;
      },
      live: new Set([...winners.keys()]),
      unassigned: unassignedMarkers(roles, snapshot.tokens),
      hint: driveHint(voice, {...tracker, connected: status.state === "connected"}, roles),
      credit: "",
    });
  };

  const schedule = (): void => {
    if (frame !== 0) return;
    frame = window.requestAnimationFrame(render);
  };

  const resize = (): void => {
    viewport = surfaceViewport();
    root.setAttribute("viewBox", `0 0 ${viewport.width} ${viewport.height}`);
    scene.resize(sceneBox(viewport));
    readout.resize(viewport);
    schedule();
  };

  input.subscribe((next, nextStatus) => {
    snapshot = next;
    status = nextStatus;
    schedule();
  });
  window.addEventListener("resize", resize, {passive: true});
  window.addEventListener("pagehide", () => input.disconnect());
  resize();
  input.connect();
  // The page a table opens with is written from the first update of the panel, so the table
  // says what it is before anything is turned.
  chrome.brief();
}

/** The role of a marker, which is how the two objects of this table are found. */
export function exampleRoleOf(
  roles: readonly TokenRole[], marker: number,
): TokenRole | undefined {
  return roleForMarker(roles, marker);
}
