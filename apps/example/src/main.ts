/**
 * The one entry point of the example application. The page is the surface: the scene is drawn
 * on it, the furniture of the kit stands around it, and the objects of a table or the mouse of
 * a laptop drive both.
 *
 * Query parameters:
 *   ?tuio                 a tracker on ws://localhost:3333
 *   ?tuio=host:port       a tracker somewhere else, which is how a table is addressed
 *   ?tuio=/tuio           a tracker behind the server this page came from, on its port
 *   ?tuio=off             the mouse, even where a tracker is there to be found
 *   ?tuio-version=1.1     a tracker that speaks TUIO 1.1 rather than TUIO 2.0
 *   ?ids=5,6              the ids the markers of this table carry, in the order the objects of
 *                         the application are picked up. A page which says nothing reads the
 *                         markers from 1
 *   ?lang=de              the language of every word: en, de or es, auto for the browser
 *   ?level=child          how much is said: child, adult or expert
 *
 * A page opened without `?tuio` looks for a tracker behind its own server once, at `/tuio`,
 * which is what `node scripts/table.mjs --tuio <host:port>` and `npm run dev` put there.
 */

import "@tui-core/kit/table.css";

import {
  chooseQuery, createSettings, languageOptions, LEVELS, voiceOf, watchSay, words,
} from "@tui-core/kit";
import type {ChoiceGroup, TableHost, Voice} from "@tui-core/kit";
import {markerIds} from "@tui-core/input";
import {startExample} from "./app.ts";
import {EXAMPLE_TEXT} from "./text.ts";

function element<T extends Element>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) throw new Error(`The page has no element "${id}".`);
  return found as unknown as T;
}

/**
 * The two settings of the application: which language it speaks, and how much it says. They are
 * what makes one table readable by a child, by an adult who knows nothing and by somebody of the
 * field, in the language they brought with them.
 *
 * They are not in the panel, which says what the table is showing: they wait behind the button
 * in the far corner, and each of them is a picture, because a visitor who cannot read the
 * language the table is in is the visitor who needs the language switch most.
 */
function appSettings(voice: Voice): readonly ChoiceGroup[] {
  const copy = words(voice);
  return [
    {
      id: "lang", label: copy.languageSwitch, selected: voice.locale,
      options: languageOptions().map(option => ({
        id: option.id, label: option.label, picture: `flag-${option.id}` as const,
      })),
    },
    {
      id: "level", label: copy.levelSwitch, selected: voice.level,
      options: LEVELS.map(level => ({
        id: level, label: copy.levelNames[level], picture: level,
      })),
    },
  ];
}

/**
 * An example which could not start, as whoever is in front of it needs it: one sentence, the
 * reason under it, and a button which loads the page again.
 */
function fail(message: string): void {
  const boot = element<HTMLElement>("boot");
  boot.classList.add("boot--error");
  boot.hidden = false;
  const detail = document.createElement("p");
  detail.className = "boot-detail";
  detail.textContent = message;
  boot.appendChild(detail);
}

async function start(): Promise<void> {
  const parameters = new URLSearchParams(window.location.search);
  const voice = voiceOf(parameters, window.navigator.languages ?? []);
  const copy = voice.pick(EXAMPLE_TEXT);
  // The ids are read before anything opens: a list which is not one is a table nobody can
  // drive, and it is said here rather than at the first object somebody picks up.
  const markers = markerIds(parameters);
  // Every speaker of the page reads in the language of the visitor, wherever it stands: in the
  // panel, in the note behind an element and on the page the table opens with.
  watchSay(voice);
  document.title = `${copy.title} | tui-core`;
  // The page says which language it is in, and how much it says, so that the type and the
  // spacing of a table for a six year old can be the type of a table for a six year old.
  document.documentElement.lang = voice.locale;
  document.documentElement.dataset["level"] = voice.level;
  const heading = element<HTMLElement>("boot").querySelector("h1");
  if (heading !== null) heading.textContent = copy.title;
  element<HTMLElement>("boot-message").textContent = copy.loading;

  const choose = (group: string, option: string): void => {
    // The language and the level are in the address, so that a link says them and the page
    // which is opened from it is the one that was handed over.
    if (group === "lang") chooseQuery("lang", option, "");
    if (group === "level") chooseQuery("level", option, "");
  };

  // One corner for everything which is not the table itself: the settings of the page stand in
  // a row at the bottom, beside the quiz the table puts there.
  const foot = document.createElement("div");
  foot.className = "foot";
  element<HTMLElement>("chrome").appendChild(foot);
  createSettings(foot, {voice, groups: appSettings(voice), onChoose: choose});

  const host: TableHost = {
    surface: element<HTMLElement>("surface"),
    scene: element<SVGSVGElement>("scene"),
    chrome: element<HTMLElement>("chrome"),
    parameters,
    markerIds: markers,
    voice,
    title: copy.title,
    mark: {picture: "clock", color: "#007c78"},
    // A host carries the person every table of a collection is solved for. This one solves
    // nothing, so the body is the reference adult and nothing reads it.
    individual: {age: 35, sex: "female", weight: 70, height: 170},
    // A host carries the folder its exported models and reference data are in. This one has
    // none: it is the point of the example that it needs no asset.
    assets: new URL("assets/", document.baseURI),
    progress: message => {
      element<HTMLElement>("boot-message").textContent = message;
    },
    choose,
    // There is one application here, so there is nowhere to go back to: the page starts again,
    // which is what leaving the only table on the surface can mean.
    back: () => window.location.reload(),
    // The table starts again by loading itself again: nothing anybody did to it survives a
    // reload, which is what makes it a reset and not an undo. The language, the level and the
    // tracker are of the table it stands on, so they stay.
    reset: () => {
      const kept = new URLSearchParams();
      for (const key of ["lang", "level", "tuio", "tuio-version", "ids"]) {
        const value = parameters.get(key);
        if (value !== null) kept.set(key, value);
      }
      const query = kept.toString();
      window.location.href = query === ""
        ? window.location.pathname
        : `${window.location.pathname}?${query}`;
    },
  };

  await startExample(host);
  element<HTMLElement>("boot").hidden = true;
}

void start().catch((error: unknown) => {
  fail(error instanceof Error ? error.message : String(error));
});
