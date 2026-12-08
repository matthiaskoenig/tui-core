# One input interface

`@tui-core/input` speaks TUIO 2.0 and TUIO 1.1 over WebSocket, through the [`tuio-client`](https://github.com/InteractiveScapeGmbH/tuio_client_js) package of Interactive Scape. That package ships no WebSocket receiver, so this one carries a receiver built on [`osc-js`](https://github.com/adzialocha/osc-js). A browser cannot take the UDP a tracker usually sends, which is why a table has to offer the bundles over a WebSocket; [tuio.org](https://tuio.org/) has the protocol itself.

What an application sees of it is one small shape:

| TUIO 2.0 | In `@tui-core/input` |
| --- | --- |
| `Tuio20Object.token` with `cId` | `TableToken.marker` |
| `Tuio20Token.position` | `TableToken.x`, `TableToken.y`, fractions of the sensor |
| `Tuio20Token.angle` | `TableToken.angle` in 0 to 2 pi, and `TableToken.turn`, which keeps counting past it |
| `Tuio20Object.pointer` | `TablePointer`, with its radius and pressure |
| `dim` of `/tuio2/frm` | `TableSnapshot.sensor` |
| `/tuio2/alv` | A session that is no longer in `TableSnapshot.tokens` |

The package also carries the role and target vocabulary of an application and the hit test of a position against the anchors of an anatomy.

## Why there is a turn

`TableToken.turn` is the one addition. A tracker sends the angle wrapped into 0 to 2 pi, so an object turned past the boundary reads as a jump of almost a full turn backwards. The input layer undoes that by taking the shorter way round between two frames, which is how a knob turned twice reports two turns.

## The mouse is not a test double

`createMockTableInput` implements the same `TableInput` interface from mouse, touch and keyboard events, which is how a table application is developed and demonstrated without a table. An application never learns which input it is drawing.

`openTableInput` decides which it is, so every table asks the same question in one line. A page whose address names a tracker listens to that tracker alone. A page which names none asks the server it came from whether it carries one at `/tuio`, and when it does, the objects of that tracker and the mouse of this machine are merged into one surface, with the sessions of the mouse numbered far above those of the tracker so the two never meet. `?tuio=off` keeps a page on the mouse.

## Pure functions

Everything that carries logic is a pure function and is tested without a socket: the unwrapping of an angle across the 2 pi boundary, the mapping of an angle to a value, the resolution of a marker to a role, the hit test of a position against the anchors of an anatomy, and the reducer that turns the nullable token and pointer of a `Tuio20Object` into a snapshot.
