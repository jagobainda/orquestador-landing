# Conceptual sketch style

The site looks like an architect's sheet: graphite lines, partial watercolour, paper fog and one interface accent, sienna.
Cormorant Garamond is for titles, IBM Plex Mono for labels and actions, Architects Daughter for the notes on the drawing
and Inter for text. There is no dark theme because the drawing depends on the paper. Avoid shadows, frames around the
drawing and radii above 2 px.

Sienna (4.1:1 on paper) is for large text, focus and strokes only; small sienna text uses `rust` (5.5:1). Notes never go
below 14 px. The page must fit without scrolling from 360×740 to 2560×1440; smaller windows scroll. In the `wide` variant
the heading and the actions share a row to leave the height to the drawing. In the `tall` composition the drawing keeps at least 320 px of width so that the names
stay apart; a stage text of three lines takes part of the bottom margin instead of height from the drawing.

Text limits use `rem` so that the text follows the browser's font size. When it no longer fits in columns, the `stacked`
variant lists the stages in one column and the page scrolls. The notes stay in pixels because they are part of the
drawing, whose text alternative covers them.

The bridge is a single arcade, the same from bank to bank, because the providers build parts of one work. `arcade.ts` gives
its geometry and every part is drawn by the same code. People stay small against it to show the scale, always stand on a
floor, a scaffold, a ladder or the ground, and each part has one reviewer, larger and in
`rust`, who holds a plumb line down an arch left free of crews. Until the last stage the deck and the masonry are open at the
three inner joints, so that building and checking look different.

The stone is drawn as it would be cut, so that no arch looks like a single piece: a ring of voussoirs with a keystone that
reaches the cornice or the deck, and courses with alternate joints that run from bay to bay and stop at the ring. Line weight
falls from the arch to the voussoirs and to the wall, and only the watercolour varies from stone to stone, to keep the people
in front. The inner joints open along those courses, and the pier axes of the plan are dashed to fall on the vertical joints.

The test train is a steam locomotive because it has to be recognised at 20 px of height: a dark silhouette with a chimney, a
dome, a cab and two light driving wheels, whose wheels do not turn because it would not be seen. It pulls fewer carriages in
the narrower compositions, and it is drawn behind the reviewers.

The icon is a piece of the same viaduct, cut by the frame because the work goes on, with a sienna carriage off
centre. Its edges sit on whole pixels at 16 px.

The stage radios are disabled in the HTML and hidden while they are, because without a script they would change nothing.
The script that moves the drawing must enable them.
