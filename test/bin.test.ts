/**
 * How the launcher of the development server starts a command of a package.
 *
 * `npm run dev` starts vite and the simulator itself, and it starts each of them as a script of
 * this node rather than through the shim of `node_modules/.bin`: on Windows a shim is
 * `vite.cmd` beside `vite.ps1` and the name without an extension is no program at all, so
 * spawning it fails with ENOENT and the whole table does not start.
 */

import {execFile} from "node:child_process";
import {existsSync} from "node:fs";
import {isAbsolute, join} from "node:path";
import {promisify} from "node:util";
import {describe, expect, it} from "vitest";
import {binScript} from "../scripts/bin.mjs";

const run = promisify(execFile);

describe("the script of a command of a package", () => {
  it("is a file of the package itself, on every platform", () => {
    const script = binScript("vite", "vite");
    expect(script).not.toContain(join("node_modules", ".bin"));
    expect(script.endsWith(".js")).toBe(true);
    // The shim exists on this platform or it does not; the script of the package always does.
    expect(existsSync(script)).toBe(true);
  });

  // The launcher starts vite exactly this way, so this is the spawn which failed on Windows.
  it("runs under this node, which is how the launcher starts it", async () => {
    const {stdout} = await run(process.execPath, [binScript("vite", "vite"), "--version"]);
    expect(stdout).toMatch(/vite\/\d+\.\d+\.\d+/u);
  }, 30000);

  it("says which package and which command when the package has none", () => {
    expect(() => binScript("vite", "tuio")).toThrow(/vite.*tuio/su);
  });

  it("says which package when there is no such package", () => {
    expect(() => binScript("no-such-package-here", "nothing")).toThrow(/no-such-package-here/su);
  });
});

/**
 * The simulator is a package of this repository and an installed dependency of anybody else, so
 * `npm run dev` looks its command up in its own manifest rather than joining a path into
 * `packages/`: after the split there is nothing to join a path into.
 */
describe("the command of the simulator", () => {
  it("is the script its manifest names, as an absolute path", () => {
    const script = binScript("@tui-core/simulator", "tui-simulator");
    expect(isAbsolute(script)).toBe(true);
    expect(script.endsWith(join("src", "server.mjs"))).toBe(true);
    expect(script).not.toContain(join("node_modules", ".bin"));
    expect(existsSync(script)).toBe(true);
  });

  it("runs under this node, which is how the launcher starts it", async () => {
    const script = binScript("@tui-core/simulator", "tui-simulator");
    const {stdout} = await run(process.execPath, [script, "--help"]);
    expect(stdout).toContain("The TUIO simulator");
    expect(stdout).toContain("--page-port");
  }, 30000);
});
