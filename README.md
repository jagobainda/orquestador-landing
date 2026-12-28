# Orquestador — website

The landing page of Orquestador, a Windows app and Claude Code skill that splits a task among several AI models, then
reviews and tests the result.

**Website:** [orquestador.jagoba.dev](https://orquestador.jagoba.dev) · **Product:**
[jagobainda/orquestador](https://github.com/jagobainda/orquestador)

<p>
    <img src="docs/screenshots/desktop.png" alt="Orquestador landing page on a 1440×900 desktop" width="76%" />
    <img src="docs/screenshots/mobile.png" alt="Orquestador landing page on a 390×844 phone" width="22%" />
</p>

## Stack

Astro, Tailwind CSS, TypeScript and Playwright. The page is an architect's sheet on a single screen: a bridge generated
by code, in pencil and watercolour, that is built stage by stage. The motion can be interrupted at any point and
respects reduced motion.

## Development

Requires Node.js 26.

```bash
npm ci
npm run dev
npm run build
npx playwright install --only-shell chromium  # once
npm run test:e2e                              # runs against the build
npm run render:assets                         # after changing the drawing
```

In production the Node build runs under PM2 with `ecosystem.config.cjs`. The conventions are in [AGENTS.md](AGENTS.md).

---

Want your own crew? Install Orquestador from [jagobainda/orquestador](https://github.com/jagobainda/orquestador).
