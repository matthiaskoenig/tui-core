# The kit of a table

`@tui-core/kit` is what every table application shares, so that an application is its scene and its words and little else. It draws and owns:

- the surface, and the contract for its size
- the dials and the pictures and cards of the objects, with the band of numbers beside them
- the panel in the corner, with the settings, the tracker status and the choice of language and level
- the notes behind the elements, which a hover or a finger at rest opens
- the course below the scene, as a plot
- the quiz
- the voice, which reads the words aloud, and the words themselves in English, German and Spanish

Import `@tui-core/kit/table.css` once for the stylesheet. The icons are `@tui-core/kit/icons.mjs`.

## The size of a surface

A table is drawn on one surface, 1920 by 1080, and scaled to the glass in front of the visitor: a 4K table is that surface at twice the size, a laptop is it at its own size, and a window somebody made smaller is it smaller. How large the surface is is said in one place, the stylesheet of the kit, as the size of the text of the page:

```css
font-size: max(10px, calc(16 * min(100vw / 1920, 100vh / 1080)));
```

Two rules follow from that, and a table which breaks either of them is a table which looks right on the machine it was written on and wrong on the glass:

- **The furniture of the page is in `rem`.** The panel, the cards of the settings, the brief, the buttons and the notes are HTML, and every length of them is a multiple of the text of the page: `0.0625rem` is the hairline of the drawing, `2.75rem` the smallest thing a finger presses. A length in pixels there is a length which stays the same while everything around it grows.
- **A scene is drawn in the pixels of the surface.** Every table lays itself out in `surfaceViewport()` of the kit rather than in the window, which is the window in the pixels of the drawing, and sets that as the `viewBox` of its scene. The browser then scales the lines, the text and the layout of it together. A length inside a scene is therefore in `px`, which are the pixels of that surface and not of the glass; a length in `rem` inside a scene scales twice.

`surfaceScale()` is the number itself, for the few places which have to speak in the pixels of the glass: the note of the info layer, which is placed beside an element the browser measured, and how far a tapping finger may travel before it was going somewhere else. A finger of the tracker arrives as a fraction of the sensor and is multiplied by the window, so it is in those pixels too.

## Pressing something, and the note behind it

A table has no mouse. `createPress` reads the fingers of the tracker and presses anything carrying `data-dwell`, by a tap or by a finger which rests on it for `PRESS`, and what a press does is send the click of a mouse: the handler a laptop needs is the handler a table needs.

One finger is one press. The screen which answers a press is drawn while the finger that made it is still on the glass, and a finger which could press again would choose from that screen before the visitor has seen it: a single touch on the first screen of a table took the language and the reading level behind it. A finger presses nothing more until it has been lifted, however the drawing under it changes.

`createPlot` draws the courses of a solve, and each course writes its value where the cursor crosses it. A label stands just above the point it belongs to, so which course is which is read from where its label is; labels which have run into each other are one block, and the block stands above the highest of the points in it, because a block standing above the lowest has the curves of the others running through it.

`createInfo` opens the note of anything carrying `data-info` when a finger rests on it, and places the note under that element, or above it where there is no room. A drawing whose elements stand among each other says so with `data-info-clear` on the group: the note is then given the room around the whole of it rather than around the one element, because a note under one segment of a liver lands on the next segment, which is the map the visitor is reading.
