# tui-core

Three packages for applications on a table you can touch. A physical object on a multitouch table is recognised by its marker, carries a value in its angle and acts on what it lies next to. The input is [TUIO](https://tuio.org/), the protocol of tangible surfaces, which the tables of [Interactive Scape](https://www.interactive-scape.com/) and the [simulator](packages/simulator.md) speak.

A mouse implements the same interface. An application is written against `TableInput` and never learns whether a tracker or a hand on a laptop is moving the objects, so everything runs on a laptop as well.

| Package | What it is |
| --- | --- |
| `@tui-core/input` | TUIO 2.0 and TUIO 1.1 over WebSocket, and the mouse, as one `TableInput` |
| `@tui-core/kit` | What every table shares: the surface, the dials, the cards, the panel, the notes, the quiz, the voice and the words |
| `@tui-core/simulator` | A TUIO tracker for development: a control surface in a browser page and the bundles on a WebSocket |

```bash
npm install @tui-core/kit @tui-core/input
npm install --save-dev @tui-core/simulator
```

[The packages](packages/index.md) says how the three fit together. [Development](development.md) is for working on this repository.
