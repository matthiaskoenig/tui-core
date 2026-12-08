# tui-core
[![release](https://img.shields.io/github/v/release/matthiaskoenig/tui-core?color=2f6fd0)](https://github.com/matthiaskoenig/tui-core/releases)
[![ci](https://github.com/matthiaskoenig/tui-core/actions/workflows/ci.yml/badge.svg)](https://github.com/matthiaskoenig/tui-core/actions/workflows/ci.yml)
[![documentation](https://github.com/matthiaskoenig/tui-core/actions/workflows/docs.yml/badge.svg)](https://github.com/matthiaskoenig/tui-core/actions/workflows/docs.yml)
[![Documentation](https://img.shields.io/badge/docs-tui--core-3f51b5.svg)](https://matthiaskoenig.github.io/tui-core)
[![TUIO](https://img.shields.io/badge/TUIO-1.1%20%7C%202.0-00897b.svg)](https://tuio.org/)
[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](https://opensource.org/license/MIT)

## Overview

The layer a tangible table application is built on. An object lies on a multitouch table, says what it is by its marker, carries a value in its angle and acts on what it lies next to. The protocol is [TUIO](https://tuio.org/), and the same interface is implemented by the mouse, so an application written with this runs on a laptop without knowing the difference.

```bash
npm install @tui-core/kit @tui-core/input
npm install --save-dev @tui-core/simulator
```

| Package | What it is |
| --- | --- |
| [`@tui-core/input`](https://www.npmjs.com/package/@tui-core/input) | TUIO 2.0 and TUIO 1.1 over WebSocket, and the mouse, behind one `TableInput` interface |
| [`@tui-core/kit`](https://www.npmjs.com/package/@tui-core/kit) | What every table application shares: the surface, the dials, the cards of the objects, the band of numbers, the panel, the notes, the quiz and the voice |
| [`@tui-core/simulator`](https://www.npmjs.com/package/@tui-core/simulator) | A TUIO tracker for development: a control surface in a browser page and the bundles of a tracker on a WebSocket |

Built with it: [tui-pkpdsim](https://github.com/matthiaskoenig/tui-pkpdsim), the PBPK/PD tables, and `tui-lobule`, the liver lobule of [slidesim](https://github.com/matthiaskoenig/slidesim).

**Documentation: [matthiaskoenig.github.io/tui-core](https://matthiaskoenig.github.io/tui-core)** - the three packages, the surface contract they hold an application to, and how the repository is put together.

## How to cite

If you use `tui-core` please cite the archived software on [Zenodo](https://zenodo.org/) and the repository itself:

> König, M. (2026). *tui-core: the TUIO layer of a tangible table application* [Computer software]. https://github.com/matthiaskoenig/tui-core

```bibtex
@software{konig_tui_core,
  author    = {König, Matthias},
  title     = {tui-core: the TUIO layer of a tangible table application},
  year      = {2026},
  publisher = {GitHub},
  url       = {https://github.com/matthiaskoenig/tui-core},
}
```

## License

* Source code: [MIT](https://opensource.org/license/MIT)
* Documentation: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.

## Funding

Matthias König is supported by the German Research Foundation (DFG) within the Research Unit Programme FOR 5151 "QuaLiPerF (Quantifying Liver Perfusion-Function Relationship in Complex Resection - A Systems Medicine Approach)" by grant number 436883643 and by grant number 465194077 (Priority Programme SPP 2311, Subproject SimLivA).

Matthias König was supported by the Federal Ministry of Education and Research (BMBF, Germany) within the research network Systems Medicine of the Liver (**LiSyM**, grant number 031L0054).

© 2026 [Matthias König](https://livermetabolism.com)
