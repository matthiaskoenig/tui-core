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
