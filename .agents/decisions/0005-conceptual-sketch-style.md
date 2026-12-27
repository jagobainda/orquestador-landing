# Conceptual sketch style

The site looks like an architect's sheet: graphite lines, partial watercolour, paper fog and one interface accent, sienna.
Cormorant Garamond is for titles, IBM Plex Mono for labels and actions, Architects Daughter for the notes on the drawing
and Inter for text. There is no dark theme because the drawing depends on the paper. Avoid shadows, frames around the
drawing and radii above 2 px.

Sienna (4.1:1 on paper) is for large text, focus and strokes only; small sienna text uses `rust` (5.5:1). Notes never go
below 14 px. The page must fit without scrolling from 360×740 to 2560×1440, so the drawing takes less room than the style
asks for; smaller windows scroll. In the `tall` composition the drawing keeps at least 320 px of width so that the names
stay apart.

Text limits use `rem` so that the text follows the browser's font size. When it no longer fits in columns, the `stacked`
variant lists the stages in one column and the page scrolls. The notes stay in pixels because they are part of the
drawing, whose text alternative covers them.

The stage radios are disabled in the HTML and hidden while they are, because without a script they would change nothing.
The script that moves the drawing must enable them.
