# Generated illustration

The bridge is drawn by code in `src/lib/illustration/` from fixed seeds, once per composition: `wide`, `mid` and `tall`.
Astro calls `drawScene` at build time and inlines the line work as SVG, so it never goes stale. The landscape and the
watercolour of each part need `feTurbulence` filters, which are too slow to run live, so `npm run render:assets` renders
them with Playwright's Chromium to `src/assets/illustration/`, together with the paper and pencil grain tiles,
`public/og-image.png` and `public/apple-touch-icon.png`. Run it after any change to the drawing, the favicon or the
provider names, and commit the result. It needs network access for the fonts of the social image. A different Chromium
version may produce different bytes for the same drawing.

The people are the heaviest repeated element, so `figures.ts` defines each pose once per composition and every person is a
`<use>`. `works.ts` lists by hand who does what, bay by bay, because generated crews repeated the same scenes in every part.

A single value from 0 to 5 describes the progress of the drawing, one unit per stage. Every element carries its range:
`data-draw="start end length"` for strokes, `data-fade="start end"` for fills, washes and notes, and
`data-travel="start end offset"` for the train. The train also carries a `data-steam` plume, whose opacity follows the
progress of the crossing and is 0 at both ends, so that the finished drawing is the same with and without a script. The
terrain wash fades in, but its ground line and rocks are SVG strokes so that they are drawn. Without a script the drawing is finished.

`src/scripts/illustration.ts` moves that value and `src/lib/motion.ts` calculates it: a 5.7 s entrance and, once a stage is
chosen, a critically damped spring that starts from the current position and velocity and stops at its first contact with
the stage. There is no animation library because one value drives everything and must keep its velocity when it is
interrupted. An inline script sets `data-intro` on `<html>` to hide the drawing before the first paint, and removes it after
3 seconds in case the module fails.

The last stage takes the last 2.6 s of the entrance, because the train crosses slowly during all of it. The parts finish at
4 and the train leaves at once, while the joints close one after another in front of it: each one must be closed before the
engine reaches it, and the first is only a tenth of the way in `mid` and `tall`. Waiting for the joints made the entrance
seem to freeze. For the same reason every group draws until its very end, and the plan is drawn from bank to bank, so that
its long lines are still growing when the names appear. Leave no interval without a moving element; a test checks it.

The provider names have no gradient behind them: Chrome compiled its shader when the first name appeared and stopped the
entrance for about 165 ms on a first visit. Avoid introducing a new kind of paint halfway through the entrance.

Only the visible composition is downloaded. Lazy loading cannot ensure it, because browsers ignore it without JavaScript,
so every layer has a `<source media>` and an empty fallback image, and the landscape is preloaded. The `media` of each
composition in `compositions.ts` must match its variant in `global.css`.
