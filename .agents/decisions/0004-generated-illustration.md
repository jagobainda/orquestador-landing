# Generated illustration

The bridge is drawn by code in `src/lib/illustration/` from fixed seeds, once per composition: `wide`, `mid` and `tall`.
Astro calls `drawScene` at build time and inlines the line work as SVG, so it never goes stale. The landscape and the
watercolour of each span need `feTurbulence` filters, which are too slow to run live, so `npm run render:assets` renders
them with Playwright's Chromium to `src/assets/illustration/`, together with the paper and pencil grain tiles,
`public/og-image.png` and `public/apple-touch-icon.png`. Run it after any change to the drawing, the favicon or the
provider names, and commit the result. It needs network access for the fonts of the social image. A different Chromium
version may produce different bytes for the same drawing.

A single value from 0 to 5 describes the progress of the drawing, one unit per stage. Every element carries its range:
`data-draw="start end length"` for strokes, `data-fade="start end"` for fills, washes and notes, and
`data-travel="start end offset"` for the tram. Without a script the drawing is finished.
