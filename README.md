# tui-core
[![release](https://img.shields.io/github/v/release/matthiaskoenig/tui-core?color=2f6fd0)](https://github.com/matthiaskoenig/tui-core/releases)
[![ci](https://github.com/matthiaskoenig/tui-core/actions/workflows/ci.yml/badge.svg)](https://github.com/matthiaskoenig/tui-core/actions/workflows/ci.yml)
[![documentation](https://github.com/matthiaskoenig/tui-core/actions/workflows/docs.yml/badge.svg)](https://github.com/matthiaskoenig/tui-core/actions/workflows/docs.yml)
[![Documentation](https://img.shields.io/badge/docs-tui--core-3f51b5.svg)](https://matthiaskoenig.github.io/tui-core)
[![TUIO](https://img.shields.io/badge/TUIO-1.1%20%7C%202.0-00897b.svg)](https://tuio.org/)
[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](https://opensource.org/license/MIT)

The base of tangible table applications, in three npm packages. An object on the glass of a multitouch table is recognised by its marker and carries a value in its angle. The input is [TUIO](https://tuio.org/), the protocol of tangible surfaces, and a mouse implements the same interface, so everything also runs on a laptop. They are for people who build an application for a table and want the input, the surface and a tracker to develop against without writing them again.

- `@tui-core/input` reads TUIO 2.0 and TUIO 1.1 over WebSocket, and the mouse, as one `TableInput`.
- `@tui-core/kit` is what every table application shares: the surface, the dials, the cards, the panel, the notes, the quiz, the voice and the words.
- `@tui-core/simulator` is a TUIO tracker for development, on plain `node`.

## Install

```bash
npm install @tui-core/kit @tui-core/input
npm install --save-dev @tui-core/simulator
```

## Documentation

[matthiaskoenig.github.io/tui-core](https://matthiaskoenig.github.io/tui-core)

| Page | What it is for |
| --- | --- |
| [The packages](https://matthiaskoenig.github.io/tui-core/packages/) | The three packages and the direction their dependencies run |
| [One input interface](https://matthiaskoenig.github.io/tui-core/packages/input/) | TUIO and the mouse behind one `TableInput` |
| [The kit of a table](https://matthiaskoenig.github.io/tui-core/packages/kit/) | What every table draws, and the size of a surface |
| [The simulator](https://matthiaskoenig.github.io/tui-core/packages/simulator/) | A tracker on a laptop, and its flags |
| [Development](https://matthiaskoenig.github.io/tui-core/development/) | The layout of the repository, the tests and the releases |

## License

* Source code: [MIT](https://opensource.org/license/MIT)
* Documentation: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.

© 2026 [Matthias König](https://livermetabolism.com)
