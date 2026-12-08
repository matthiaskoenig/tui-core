/**
 * That the control page of the simulator is served whole.
 *
 * The page is drawn with the kit, which is no longer a folder beside this one: it is
 * `@tui-core/kit`, resolved through its manifest wherever npm put it. Resolving a manifest only
 * works where the package says it may be read, and the kit did not say so, so every file of the
 * kit the page asked for answered 404 and the page came up without its stylesheet or its icons.
 * Nothing noticed: the server starts, the tracker runs, and only the page in front of somebody
 * is wrong.
 *
 * So this starts the simulator as the command it is and asks it for those files over HTTP, which
 * is the way a browser meets them.
 */

import {spawn} from "node:child_process";
import {fileURLToPath} from "node:url";
import {afterAll, beforeAll, describe, expect, it} from "vitest";

const SERVER = fileURLToPath(new URL("../src/server.mjs", import.meta.url));
/** Two ports of its own, so a simulator somebody is using is not disturbed by the test. */
const TRACKER = 39331;
const PAGE = 39341;

let simulator;

/** Wait until the page server answers, or give up and let the test say what it got. */
async function waiting(url, attempts = 80) {
  for (let left = attempts; left > 0; left--) {
    try {
      const answer = await fetch(url);
      if (answer.ok) return answer;
    } catch {
      // not listening yet
    }
    await new Promise(resume => setTimeout(resume, 125));
  }
  throw new Error(`the simulator never answered on ${url}`);
}

beforeAll(async () => {
  simulator = spawn(
    process.execPath, [SERVER, "--port", String(TRACKER), "--page-port", String(PAGE)],
    {stdio: "ignore"});
  await waiting(`http://localhost:${PAGE}/`);
}, 20_000);

afterAll(() => {
  simulator?.kill();
});

describe("the control page of the simulator", () => {
  it("is served", async () => {
    const answer = await fetch(`http://localhost:${PAGE}/`);
    expect(answer.status).toBe(200);
    expect(await answer.text()).toContain("<html");
  });

  // The two files the page takes from the kit. A manifest which cannot be read resolves to
  // nothing, the server has no folder to read them from, and both answer 404.
  it.each(["/kit/table.css", "/kit/icons.mjs"])("serves %s, which it takes from the kit", async path => {
    const answer = await fetch(`http://localhost:${PAGE}${path}`);
    expect(answer.status).toBe(200);
    expect((await answer.text()).length).toBeGreaterThan(0);
  });

  // Nothing above the folders it serves, whatever a request asks for.
  it("serves nothing above the folders it is given", async () => {
    const answer = await fetch(`http://localhost:${PAGE}/kit/../../package.json`);
    expect(answer.status).not.toBe(200);
  });
});
