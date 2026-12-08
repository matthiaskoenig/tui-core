/**
 * The commands of `package.json` run on every shell.
 *
 * npm runs them through `cmd.exe` on Windows and through `sh` everywhere else, and the two share
 * almost no syntax: a default of `${VAR:-...}`, a substitution of `$(...)` and a variable put in
 * front of a command are all read literally by `cmd.exe`, so a command which uses one of them is
 * a command which only half of the machines of a table can run.
 */

import {readFileSync} from "node:fs";
import {describe, expect, it} from "vitest";

const scripts = (JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
) as {scripts: Record<string, string>}).scripts;

describe("every command of the repository", () => {
  it("is there to be read", () => {
    expect(Object.keys(scripts).length).toBeGreaterThan(5);
  });

  it("asks for no expansion of a shell", () => {
    for (const [name, command] of Object.entries(scripts)) {
      expect(command, name).not.toMatch(/\$\{/u);
      expect(command, name).not.toMatch(/\$\(/u);
      expect(command, name).not.toMatch(/`/u);
    }
  });

  it("puts no variable in front of a command", () => {
    for (const [name, command] of Object.entries(scripts)) {
      expect(command, name).not.toMatch(/^\s*[A-Za-z_][A-Za-z0-9_]*=/u);
    }
  });

  // Nobody types `--`: npm keeps the flags before it for itself, so a command which needs a
  // flag is a command of its own, written out in full.
  it("carries no -- of its own, because nobody types one", () => {
    for (const [name, command] of Object.entries(scripts)) {
      expect(command.split(/\s+/u), name).not.toContain("--");
    }
  });

  // The two apps of the repository are two commands, and neither starts the other: the example
  // is the application and the tracker it listens to, the simulator is a tracker and the
  // surface which drives it, and `npm run dev` is the one which starts both for a laptop.
  it("has one for each app, and one which starts both", () => {
    expect(scripts["dev:app"] ?? "").toContain("scripts/table.mjs");
    expect(scripts["dev:app"] ?? "").not.toContain("simulator");
    expect(scripts["simulator"] ?? "").toContain("simulator");
    expect(scripts["simulator"] ?? "").not.toContain("scripts/table.mjs");
    expect(scripts["dev"] ?? "").toContain("scripts/dev.mjs");
  });

  it("quotes nothing the way only a POSIX shell reads it", () => {
    for (const [name, command] of Object.entries(scripts)) {
      expect(command, name).not.toContain("'");
    }
  });
});
