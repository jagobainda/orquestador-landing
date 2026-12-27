import { expect, test, type Page } from "@playwright/test";
import home from "../../src/content/landing/home.json" with { type: "json" };
import notFound from "../../src/content/pages/404.json" with { type: "json" };
import index from "../../src/content/pages/index.json" with { type: "json" };
import { auditLayout, openAtRest } from "./layout";

const SINGLE_VIEW_SIZES = [
    [2560, 1440],
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [1280, 720],
    [1024, 768],
    [768, 1024],
    [390, 844],
    [360, 740],
];
const SCROLLING_SIZES = [
    [320, 568],
    [390, 664],
    [720, 450],
];

const NARROW = 600;

const pages = [
    {
        path: "/",
        texts: (width: number) => [
            index.lead,
            ...index.actions.map(({ label }) => label),
            home.author.label,
            home.guide.label,
            ...home.stages.map(({ name }) => name),
            ...(width <= NARROW ? [home.summary] : home.stages.map(({ text }) => text)),
            ...home.notes.tall.filter(({ kind }) => kind === "name").map(({ text }) => text),
        ],
    },
    { path: "/this-page-does-not-exist", texts: () => [notFound.lead, ...notFound.actions.map(({ label }) => label)] },
];

async function expectCleanLayout(page: Page, texts: string[]) {
    const layout = await auditLayout(page);
    expect(layout).toMatchObject({ cut: [], collisions: [] });
    expect(layout.texts).toEqual(expect.arrayContaining(texts));
    expect(layout.overflow.x).toBe(0);
    return layout.overflow.y;
}

for (const { path, texts } of pages) {
    for (const [width, height] of SINGLE_VIEW_SIZES) {
        test(`${path} fits in ${width}×${height}`, async ({ page }) => {
            await page.setViewportSize({ width, height });
            await openAtRest(page, path);
            expect(await expectCleanLayout(page, texts(width))).toBe(0);
        });
    }

    for (const [width, height] of SCROLLING_SIZES) {
        test(`${path} can be read by scrolling in ${width}×${height}`, async ({ page }) => {
            await page.setViewportSize({ width, height });
            await openAtRest(page, path);
            const scrollable = await expectCleanLayout(page, texts(width));
            await page.mouse.move(width / 2, height / 2);
            await page.mouse.wheel(0, 2000);
            await expect.poll(() => page.evaluate(() => scrollY)).toBe(scrollable);
        });
    }
}
