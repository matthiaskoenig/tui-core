/**
 * What a consumer gets when they install one of these packages.
 *
 * Three of the five things the design asks for are only visible from outside this repository: a
 * consumer imports `@tui-core/kit/table.css`, type-checks against the emitted `.d.ts` rather
 * than against the source, and starts the simulator as the script its manifest names. Each of
 * them fails in somebody else's build and not in this one, so each of them is read here out of
 * the tarball that `npm publish` would send and out of the manifest that goes with it.
 */

import {execFileSync} from "node:child_process";
import {readdirSync, readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {beforeAll, describe, expect, it} from "vitest";

const root = new URL("../", import.meta.url);

/**
 * npm itself, as the script it is rather than as the command it is called by.
 *
 * On Windows `npm` is `npm.cmd`, and node refuses to spawn a batch file at all: `execFileSync`
 * of it fails with EINVAL, which is what this test did there while asserting the very rule it
 * broke. It is the same rule `scripts/bin.mjs` keeps for every other command of this
 * repository, and it is kept the same way: find the JavaScript and run it with this node.
 *
 * `npm_execpath` is set by npm for anything it starts, which is how the suite is run. A suite
 * started some other way resolves npm out of `node_modules` instead.
 */
const NPM = process.env["npm_execpath"]
  ?? createRequire(import.meta.url).resolve("npm/bin/npm-cli.js");

interface Pack {
  readonly files: readonly {readonly path: string}[];
}

/** What `npm pack --json` writes, which npm changed the shape of in npm 12. */
type Packs = readonly Pack[] | Readonly<Record<string, Pack>>;

interface Manifest {
  readonly name: string;
  readonly bin?: Readonly<Record<string, string>>;
  readonly exports?: Readonly<Record<string, {readonly types?: string} | string>>;
}

/** The manifest of a workspace, by the name a consumer installs it under. */
function manifest(name: string): Manifest {
  for (const folder of ["packages", "apps"]) {
    for (const entry of readdirSync(new URL(`${folder}/`, root), {withFileTypes: true})) {
      if (!entry.isDirectory()) continue;
      const path = new URL(`${folder}/${entry.name}/package.json`, root);
      const found = JSON.parse(readFileSync(path, "utf8")) as Manifest;
      if (found.name === name) return found;
    }
  }
  throw new Error(`There is no workspace "${name}" in this repository.`);
}

/**
 * The files of the tarball of a workspace, as `npm publish` would pack them. The pack is a dry
 * run, so nothing is written and nothing is sent.
 */
function packed(name: string): readonly string[] {
  const output = execFileSync(
    process.execPath, [NPM, "pack", "--dry-run", "--json", "--workspace", name],
    {cwd: fileURLToPath(root), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"]});
  // npm wrote a list of packs up to npm 11 and a map of them, keyed by the name of the
  // workspace, from npm 12 on. Either is one pack here, because one workspace was named.
  const report = JSON.parse(output) as Packs;
  const packs = Array.isArray(report) ? report : Object.values(report);
  const pack = packs[0];
  if (pack === undefined) throw new Error(`npm packed nothing for "${name}".`);
  return pack.files.map(file => file.path);
}

describe("the tarball of a package", () => {
  // The whole repository is built once, in the order its workspaces depend on each other: the
  // kit type-checks against the emitted types of the input layer, so a pack of the kit alone
  // in a clean clone has nothing to check against. `prepack` of a package then finds its own
  // build done and is a no-op.
  beforeAll(() => {
    execFileSync(process.execPath, [NPM, "run", "build"], {
      cwd: fileURLToPath(root), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
    });
  }, 300000);


  it("carries the entry, the types and the stylesheet a consumer imports", () => {
    const files = packed("@tui-core/kit");
    expect(files).toContain("dist/index.js");
    expect(files).toContain("dist/index.d.ts");
    expect(files).toContain("src/table.css");
    expect(files).toContain("src/icons.mjs");
    expect(files).toContain("src/icons.d.mts");
  }, 180000);

  it("carries the entry and the types of the input layer", () => {
    const files = packed("@tui-core/input");
    expect(files).toContain("dist/index.js");
    expect(files).toContain("dist/index.d.ts");
  }, 180000);

  it("carries the script of the simulator, which is the command of its manifest", () => {
    const files = packed("@tui-core/simulator");
    expect(files).toContain("src/server.mjs");
    expect(files).toContain("public/index.html");
  }, 180000);

  it("names every export a consumer reaches for", () => {
    const kit = manifest("@tui-core/kit");
    expect(Object.keys(kit.exports ?? {}))
      .toEqual([".", "./table.css", "./icons.mjs", "./package.json"]);
    const entry = (kit.exports ?? {})["."];
    expect(typeof entry === "string" ? entry : entry?.types).toBe("./dist/index.d.ts");
  });

  it("names the one export of the input layer", () => {
    const input = manifest("@tui-core/input");
    expect(Object.keys(input.exports ?? {})).toEqual([".", "./package.json"]);
    const entry = (input.exports ?? {})["."];
    expect(typeof entry === "string" ? entry : entry?.types).toBe("./dist/index.d.ts");
  });

  // A package which names its exports hides everything it does not name, its own manifest
  // included, and a manifest is how one package finds where npm put another: the simulator
  // reads the kit's to learn which folder to serve the page's stylesheet and icons from. Left
  // unnamed, that lookup throws, the folder is nothing, and every file of the kit the control
  // page asks for answers 404 while the server still starts and the tracker still runs.
  it.each(["@tui-core/input", "@tui-core/kit", "@tui-core/simulator"])(
    "lets %s be found by its manifest, which is how one package locates another", name => {
      expect((manifest(name).exports ?? {})["./package.json"]).toBe("./package.json");
    });

  it("gives the simulator a command, because a shim is no program on Windows", () => {
    expect(manifest("@tui-core/simulator").bin).toEqual({"tui-simulator": "src/server.mjs"});
  });
});
