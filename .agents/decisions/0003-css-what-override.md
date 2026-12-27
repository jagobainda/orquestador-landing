# css-what override

SVGO 4.1.0 and css-select 6.0.0 both request `css-what` `^7.0.0`. Every release up to 8.0.0 has advisories rated
moderate: GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942 and GHSA-9j36-46c5-8qff. `package.json` overrides `css-what` to
`^8.1.0` at the root because both packages request it.

The override crosses a major version. When SVGO, Astro or astro-icon is updated, build a page with a local icon that
contains a `<style>` element and check the SVG in the output. Remove the override when SVGO and css-select request a
patched `css-what`.
