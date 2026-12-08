# The packages

The three packages are published separately and versioned together.

| Package | What it is for | Depends on |
| --- | --- | --- |
| [`@tui-core/input`](input.md) | One `TableInput` for TUIO 2.0, TUIO 1.1 and the mouse | Nothing of ours |
| [`@tui-core/kit`](kit.md) | The surface and everything drawn on it | `@tui-core/input` |
| [`@tui-core/simulator`](simulator.md) | A tracker to develop against | Neither |

## The dependencies run one way

`input` depends on nothing of ours. `kit` depends on `input`. `simulator` depends on neither, because a tracker and a receiver share only the protocol: the simulator sends bundles and the input layer reads them, and nothing in either has to know the other exists. That is also what makes the simulator usable against an application that does not use this repository at all.

## One function is written twice

`wrapAngle` is deliberately duplicated between `packages/simulator/src/angle.mjs` and `packages/input/src/angle.ts`. The input layer is TypeScript and the simulator is plain `.mjs` that runs on `node` without a build, so sharing it would make one depend on the other. Both are a few lines, and a copy is cheaper than a dependency between a bundled package and a script.
