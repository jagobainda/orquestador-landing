# domutils override

SVGO 4.1.0, a dependency of Astro, depends on css-select 6.0.0, which requests `domutils` `^3.2.2`. Every
release up to 4.0.2 has denial-of-service advisories rated high, such as GHSA-42h4-gpjh-8xhf. `package.json`
overrides `domutils` to `^4.1.2` inside css-select only.

The override crosses a major version. Astro loads SVGO only through its optional SVG optimiser, which this project does
not enable. If it is ever enabled, build a page with an SVG that contains a `<style>` element and check the output. Remove the override when SVGO depends on a css-select
release that requests a patched `domutils`.
