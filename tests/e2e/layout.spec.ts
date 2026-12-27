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

const LARGE_TEXT_SIZES = [
    [1440, 900],
    [1024, 768],
    [768, 1024],
    [390, 844],
];

const NARROW = 600;
const reviewNotes = Object.values(home.notes)
    .flat()
    .filter(({ kind }) => kind === "review");
const plain = (html: string) => html.replace(/<[^>]+>/g, "");

const pages = [
    {
        path: "/",
        texts: (width: number) => [
            plain(index.heading),
            index.lead,
            expect.stringContaining(home.requirements),
            ...index.actions.map(({ label }) => label),
            home.author.label,
            home.guide.label,
            ...home.stages.map(({ name }) => name),
            ...(width <= NARROW ? [home.summary] : home.stages.map(({ text }) => text)),
            ...home.notes.tall.filter(({ kind }) => kind === "name").map(({ text }) => text),
        ],
    },
    {
        path: "/this-page-does-not-exist",
        texts: () => [plain(notFound.heading), notFound.lead, ...notFound.actions.map(({ label }) => label)],
    },
];

async function expectScrollsTo(page: Page, end: number) {
    const { width, height } = page.viewportSize()!;
    await page.mouse.move(width / 2, height / 2);
    await page.mouse.wheel(0, 5000);
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(end);
}

async function expectCleanLayout(page: Page, texts: unknown[]) {
    const layout = await auditLayout(page);
    expect(layout).toMatchObject({ cut: [], collisions: [] });
    expect(layout.texts).toEqual(expect.arrayContaining(texts));
    expect(layout.overflow.x).toBe(0);
    return layout.overflow.y;
}

for (const [width, height] of SINGLE_VIEW_SIZES) {
    test(`every part has its reviewer and one note explains them in ${width}×${height}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await openAtRest(page, "/");
        const scene = page.locator("[data-scene]:visible");
        const people = scene.locator("[data-part^=review] use");
        await expect(people).toHaveCount(4);
        for (const [part, person] of (await people.all()).entries()) {
            await expect(person).toBeInViewport({ ratio: 1 });
            const { x, width } = (await person.boundingBox())!;
            const span = (await scene.locator(`[data-part=span${part}tier0]`).boundingBox())!;
            expect(x).toBeGreaterThan(span.x);
            expect(x + width).toBeLessThan(span.x + span.width);
        }
        const { texts } = await auditLayout(page);
        const notes = texts.filter(text => reviewNotes.some(note => plain(note.text) === text));
        expect(notes).toEqual([expect.stringContaining("another model")]);
    });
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
            await expectScrollsTo(page, await expectCleanLayout(page, texts(width)));
        });
    }

    for (const [width, height] of LARGE_TEXT_SIZES) {
        test(`${path} grows with the browser text size in ${width}×${height}`, async ({ page }) => {
            const textSize = () =>
                page
                    .locator(".intro p")
                    .first()
                    .evaluate(p => parseFloat(getComputedStyle(p).fontSize));
            await page.setViewportSize({ width, height });
            await openAtRest(page, path);
            const usual = await textSize();
            const session = await page.context().newCDPSession(page);
            await session.send("Page.enable");
            await session.send("Page.setFontSizes", { fontSizes: { standard: 32 } });
            await openAtRest(page, path);
            expect(await textSize()).toBeGreaterThan(usual * 1.5);
            await expectScrollsTo(page, await expectCleanLayout(page, texts(Infinity)));
        });
    }
}
