# orquestador-landing

Read the [project skill](.claude/skills/astro-implement/SKILL.md) before changing this project.

## No comments

Write no comments in source, templates, styles, tests, scripts or configuration. Remove existing comments when
editing a file. Simplify unclear code. Record non-obvious decisions in short English ADRs under
`.agents/decisions/` and link them below.

## Architecture

- Prerender routes with Astro (`output: "static"`) and the standalone Node adapter. Opt single routes into SSR
  with `export const prerender = false`. Use strict TypeScript.
- Keep `src/pages/` routes thin. Read each page with `getEntry("pages", id)`, render through `BaseLayout` and
  put page composition in `src/components/pages/`.
- Store copy in Content Collections. Validate JSON under `src/content/` with `glob` and Zod from `astro/zod`
  in `src/content.config.ts`. Keep the site URL in `src/lib/seo.ts`.
- Keep Tailwind, the theme tokens and the `wide`, `mid`, `tall`, `narrow` and `stacked` variants in `src/styles/global.css`.
- Draw the illustration in `src/lib/illustration/` and run `npm run render:assets` after changing it (see 0004).
- Move the drawing from `src/scripts/illustration.ts`, with its calculations in `src/lib/motion.ts` (see 0004).
- Import one client module per domain from `src/scripts/` in the relevant component's `<script>`. No `main.ts`.

## Commands

Use Node 26 and `npm ci`. Run `npm run dev` locally and `npm run format` to apply Prettier.
Before pushing, run `npm run format:check`, `npm run typecheck`, `npm run build`,
`npm run test:e2e` and `npm audit --audit-level=high`. Use `npm run preview` to inspect the build.

Install Chromium once with `npx playwright install --only-shell chromium`. The tests start the standalone server
on 127.0.0.1 using `E2E_PORT` (default 4387). Read expected copy from `src/content/`; only `site.spec.ts` names the
production domain and the link targets.

Keep every dependency on its latest compatible version and `npm audit` at 0. Never run `npm audit fix --force`.
Each `overrides` entry and each version held back needs an ADR.

## Decisions

- [0001 · TypeScript held at 6](.agents/decisions/0001-typescript-held-at-6.md)
- [0002 · domutils override](.agents/decisions/0002-domutils-override.md)
- [0003 · css-what override](.agents/decisions/0003-css-what-override.md)
- [0004 · Generated illustration](.agents/decisions/0004-generated-illustration.md)
- [0005 · Conceptual sketch style](.agents/decisions/0005-conceptual-sketch-style.md)
