# Development

## The layout

| Path | What is in it |
| --- | --- |
| `packages/input` | `@tui-core/input`: TUIO 2.0 and TUIO 1.1 over WebSocket and the mouse behind one `TableInput` interface, and the role, angle and target vocabulary |
| `packages/kit` | `@tui-core/kit`: what every table application shares, the surface, the dials, the pictures and cards of the objects, the band of numbers, the panel in the corner, the notes behind the elements and the course below the scene |
| `packages/simulator` | `@tui-core/simulator`: the TUIO simulator, a control page and the tracker that serves it, on plain `node`, in either version of the protocol and over either transport |
| `apps/example` | One application which is nobody's table. It is the second caller of the kit, so that a change which only suits one real application is noticed here |
| `scripts/bin.mjs` | Where the command of a package lives, resolved from its manifest and never through a shim of `node_modules/.bin` |
| `scripts/dev.mjs` | Starts the example application and the simulator, pointed at each other |
| `scripts/table.mjs` | Serves the example application, the development server or the build |
| `docs/` | This site |

The repository is an npm workspace. The two library packages are published, so they build to `dist` and are consumed as JavaScript with types beside it; the simulator is plain `node` and ships its source.

## Commands

```bash
npm install           # the workspace and its dependencies
npm run dev           # the example application on 5173, the simulator on 3344
npm run dev:app       # the example application alone, on no tracker, which is the mouse
npm run simulator     # the simulator alone: a tracker on 3333, its control page on 3344
npm test              # vitest
npm run typecheck     # tsc
npm run build         # the published shape of both library packages
npm run docs          # this site, served
npm run docs:build    # this site, strict
```

One file, or one test by its name:

```bash
npx vitest run packages/input/test/angle.test.ts
npx vitest run -t "the angle keeps counting past two pi"
```

An option is said to the script and not to `npm run`, because npm keeps the flags of a command for itself and would need `--` in front of them. Each command of `package.json` is one of these lines with its options written down, so nothing anybody types carries a `--`, and `test/scripts.test.ts` keeps that true.

Every command runs on Linux, on macOS and on Windows. A command of a package is started as the script it is, with the `node` which is running, and never through a shim of `node_modules/.bin`, which is no program under its plain name on Windows. `scripts/bin.mjs` is what reads the `bin` of a manifest and returns that script, and `test/bin.test.ts` keeps it honest.

## The published shape

The root `tsconfig.json` cannot emit: it carries `noEmit` and `allowImportingTsExtensions`, which is right for a repository that is type-checked in one pass and wrong for one that ships JavaScript. Each library package therefore has a `tsconfig.build.json` of its own which extends it and turns that around:

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "noEmit": false,
    "declaration": true,
    "declarationMap": true,
    "allowImportingTsExtensions": false,
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
```

`npm run build` is `tsc -p tsconfig.build.json` in each of them, and `prepack` runs it, so a tarball cannot be packed without one. What a consumer may reach for is the `exports` of the manifest and nothing else:

| Package | Exports |
| --- | --- |
| `@tui-core/input` | `.` |
| `@tui-core/kit` | `.`, `./table.css`, `./icons.mjs` |
| `@tui-core/simulator` | `.`, and the command `tui-simulator` |

`test/publish.test.ts` packs each one with `npm pack --dry-run` and insists that the entry, the types and the stylesheet are in the tarball. A stylesheet which is in the repository and not in the tarball is a consumer whose build fails and whose error does not point here.

## This repository is the reference copy

`tui-core`, [tui-pkpdsim](https://github.com/matthiaskoenig/tui-pkpdsim) and `tui-lobule` carry the same setup: the shape of `AGENTS.md`, the two workflows, the rulesets, the root `tsconfig.json`, `vitest.config.ts`, `.gitattributes` and the release ritual. They are copied and kept in step by hand, which is a better trade than a generator for seven small files in three repositories.

When one of them changes in a way that belongs in all three, it changes here first. The drift that would matter is drift in the kit, and the kit is a published package with a version, so it cannot drift silently; a workflow which falls a step behind is visible the moment it runs.

## Branches, the version and a release

`develop` is the default branch and takes every change through a pull request: the rulesets in `.github/rulesets/` reject a push straight to it and ask for the `node`, `windows` and `docs` checks. `main` tracks the latest release and is fast-forwarded by the `sync-main` job of `ci.yml`, never by hand.

The version is one number for the whole repository: the root `package.json` and every workspace beside it. `test/release.test.ts` fails when they disagree, when the version is no plain `x.y.z`, or when the release notes of that version are missing.

1. branch off `develop`: `git switch -c release/x.y.z develop`
2. write the release notes in `release-notes/x.y.z.md`. The first line is `# Release notes for tui-core x.y.z`, which is what the test looks for and what the GitHub release is built from
3. set the version everywhere: `npm version x.y.z --workspaces --include-workspace-root --no-git-tag-version`. It makes no tag: a squash merge would rewrite the commit and leave the tag behind on a commit which is not part of `develop`
4. make sure everything passes: `npm run typecheck`, `npm test`, `npm run build`, `npm run docs:build`
5. push the branch, open the pull request against `develop` and merge it once the checks are green
6. tag the merged commit on `develop` and push the tag:

    ```bash
    git switch develop
    git pull
    git tag x.y.z
    git push origin x.y.z
    ```

The tag starts `ci.yml` once more on the tagged tree. When the checks pass it creates the GitHub release from the notes, fast-forwards `main`, and publishes the three packages in the order they depend on each other: `input`, then `kit`, then `simulator`. npm refuses a version it already holds, so a publish which fails after one of the three is recovered by running that job again. A tag is never moved.

Check the version before pushing: a tag can be neither moved nor deleted.

### The first publish of a package

A package npm has never seen cannot be published by this repository, because a trusted
publisher can only be named on a package which already exists: npm has no pending publisher, as
PyPI does. So the first version of a new package is published by hand, from a checkout, by
somebody with the rights to it:

```bash
npm publish --workspace @tui-core/<name> --access public
```

That asks for a one-time password, and npm asks for it through the browser, so the command has
to run in a terminal it can wait on. Piped into anything, it fails at once with `EOTP` and
explains nothing about why.

Then, and only when the next release is near, name this repository as the trusted publisher of
each package:

```bash
npm trust github @tui-core/<name> --file ci.yml --repo matthiaskoenig/tui-core --allow-publish
```

After that `ci.yml` publishes through OIDC on a tag, with no token and no one-time password
anywhere. The timing matters: a trusted publisher which does not complete a publish within two
days of being named expires and can no longer be used or edited. Name it as part of cutting a
release, not before one.

## Conventions

- An application never learns which input it is drawing. Everything a table reads goes through `TableInput`, which the tracker and the mouse both implement.
- Everything that carries logic is a pure function and is tested without a socket: the unwrapping of an angle across the 2 pi boundary, the mapping of an angle to a value, the resolution of a marker to a role, the hit test of a position against the anchors of an anatomy.
- A table application never shows a browser dialog. `alert`, `confirm` and `prompt` block the surface and there is no keyboard at a table to dismiss them.
- A table is drawn on one surface, 1920 by 1080, and scaled to the glass. The page is in `rem`, a scene is in the pixels of that surface, and nothing is laid out in the pixels of the window; see [the kit](packages/kit.md).
- Every word a visitor reads comes from a `text.ts`, in three languages and at three levels. A string in the middle of a scene is a word which cannot be translated and cannot be read aloud.
- The reference state stays on screen when something fails. An empty table in front of an audience is the worst failure mode there is.
- Markdown carries no hard line wraps: a paragraph, a list item or a table row is a single line.
- No model equations live here. This repository knows about objects on glass and nothing about what they mean.

## The documentation

The site is built with [Zensical](https://zensical.org/) from the markdown in `docs/`, configured in `zensical.toml`. The build is gitignored.

```bash
uv sync --extra dev
uv run zensical serve
uv run zensical build --clean --strict
```
