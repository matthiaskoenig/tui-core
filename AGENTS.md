# Agent instructions

Guidance for coding agents working in this repository. The human-facing documentation is the site under `docs/`; this file is the short version plus the rules an agent cannot read off the code.

`CLAUDE.md` is a symlink to this file.

## What this repository is

`tui-core` is the shared base of the tangible table applications: three published npm packages. `@tui-core/input` reduces TUIO 2.0 and TUIO 1.1 over WebSocket, and the mouse, to one `TableInput`. `@tui-core/kit` is what every table shares: the surface, the dials, the pictures and cards of the objects, the panel, the notes, the quiz, the voice and the words. `@tui-core/simulator` is a TUIO tracker for development, on plain `node`.

`tui-core` is the reference copy of the setup shared by tui-core, tui-pkpdsim and tui-lobule. When a workflow, a ruleset, a tsconfig or the shape of this file changes in a way that belongs in all three, it changes here first and the other two follow.

The repository is an npm workspace (`packages/*`, `apps/*`). The root tsconfig type checks the whole tree and cannot emit, so each library package has a `tsconfig.build.json` which does. `apps/example` is the application the packages are developed against and is never published.

## Commands

```bash
npm install            # every workspace
npm run dev            # the example app on 5173, the simulator on 3344
npm run dev:app        # the example app alone, on no tracker, which is the mouse
npm run simulator      # the simulator alone: tracker on 3333, control page on 3344
npm test               # vitest
npm run typecheck      # tsc --noEmit
npm run build          # the production bundle of the example app
npm run docs           # the documentation site, served
npm run docs:build     # the same, strict
```

One test file:

```bash
npx vitest run packages/input/test/angle.test.ts
```

Flags go to the script, never to `npm run`, because npm keeps the flags of a command for itself: `node scripts/dev.mjs --port 8080`.

## Architecture

Read `docs/development.md` for the full layout. The parts that take several files to see:

- **One input interface.** `@tui-core/input` reduces TUIO to markers, positions as fractions of the sensor, and an angle that keeps counting past 2 pi (`turn`). `createMockTableInput` implements the same interface from mouse, touch and keyboard. An application never learns which input it is drawing. `openTableInput` decides.
- **One surface.** Every table is drawn on 1920 by 1080 and scaled to the glass. The furniture of the page is in `rem`; a scene lays itself out in `surfaceViewport()` and gives that to its `viewBox`. A length in `px` in the page, or in `rem` in a scene, is a bug that only shows on other hardware. The kit owns this contract.
- **Dependency direction.** `input` depends on nothing of ours. `kit` depends on `input`. `simulator` depends on neither: a tracker and a receiver share only the protocol. `wrapAngle` is therefore written twice, once in `packages/input/src/angle.ts` and once in `packages/simulator/src/angle.mjs`, and that is deliberate.
- **Packages ship built.** A package is published as `dist/` with declarations, built by its own `tsconfig.build.json`. The simulator is plain `.mjs` and ships its source.
- **One version for the whole repository.** The root `package.json` and every workspace carry the same `x.y.z`, and `release-notes/<version>.md` has to exist.

## Conventions

- Never use the em dash character. Use a plain dash.
- No attribution of agents anywhere: no `Co-Authored-By`, no "Generated with" line, badge or link in commit messages, pull requests, issues, code, comments, documentation or release notes.
- Never edit `CHANGELOG.md` or any generated file by hand.
- Our own libraries are used at their latest release (pymetadata, sbmlutils, sbmlode, sbmlsim, pkpdutils, pkpdsim, pkdb_models). When one is released, bump the floor in `pyproject.toml` and the lock right away and lift any cap holding it back.
- A table application never shows a browser dialog. `alert`, `confirm` and `prompt` block the surface and there is no keyboard at a table to dismiss them.
- What is not needed at a glance is a note behind the element it belongs to, not another paragraph on the surface.
- Everything that carries logic is a pure function and is tested without a socket.
- Markdown carries no hard line wraps: a paragraph, a list item or a table row is one line.
- Everything runs on Linux, macOS and Windows. Start a command of a package as the script it is, with the running `node`, never through a shim of `node_modules/.bin`.

## Branches and releases

`develop` is the default branch and takes every change through a pull request; the rulesets in `.github/rulesets/` reject a push straight to it. `main` tracks the latest release and is fast-forwarded by the `sync-main` job of `ci.yml`, never by hand. The release procedure is [Branches, the version and a release](docs/development.md#branches-the-version-and-a-release): notes, version across every workspace, green checks, merge, then tag. The tag publishes `@tui-core/input`, then `@tui-core/kit`, then `@tui-core/simulator`.

## Working style

- Reproduce a bug end to end, the way a visitor at the table would meet it, before fixing it.
- Lint, test failures and flakiness get fixed when seen, even when unrelated to the task.
- Prefer quality, simplicity, robustness and long-term maintainability over development cost.
- Be picky about the surface. If something looks off on the glass, fix it along the way.
