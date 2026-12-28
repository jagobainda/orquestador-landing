import { expect, test, type Page } from "@playwright/test";
import home from "../../src/content/landing/home.json" with { type: "json" };
import index from "../../src/content/pages/index.json" with { type: "json" };
import { INTRO_SECONDS, introAt, LAST_STAGE, rest, springStep } from "../../src/lib/motion";
import { expectPosition, openPaused, progress, runUntil } from "./drawing";
import { auditLayout, openAtRest } from "./layout";

const SETTLE_TIME = 2300;
const PHONE = { width: 360, height: 740 };
const drawing = (page: Page) => page.locator("[data-illustration]").first();
const steam = (page: Page) => page.locator("[data-scene]:visible [data-steam]");
const radio = (page: Page, stage: number) => page.getByRole("radio").nth(stage - 1);

async function expectChosen(page: Page, stage: number) {
    const { text, illustration } = home.stages[stage - 1];
    await expect(radio(page, stage)).toBeChecked();
    await expect(radio(page, stage)).toHaveAccessibleDescription(text);
    await expect(drawing(page)).toHaveAttribute("aria-label", illustration);
}

async function expectSettled(page: Page, stage: number) {
    await expectPosition(page, stage);
    await expect(page.locator("[data-reached]")).toHaveCount(stage);
}

test("the entrance draws the bridge and leaves no stage chosen", async ({ page }) => {
    await openPaused(page);
    await expectPosition(page, 0);
    await runUntil(page, 2);
    await expect(page.locator("[data-reached]")).toHaveCount(2);
    await page.clock.runFor(INTRO_SECONDS * 1000);
    await expectSettled(page, LAST_STAGE);
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
    await expect(drawing(page)).toHaveAttribute("aria-label", index.illustration);
});

test("something moves at every moment from the building of the parts to the end", async ({ page }) => {
    await openAtRest(page, "/");
    const pauses = await page.locator("[data-scene]").evaluateAll(scenes =>
        scenes.map(scene => {
            const ranges = [
                ...scene.querySelectorAll<HTMLElement | SVGElement>("[data-draw], [data-fade], [data-travel]"),
            ]
                .map(({ dataset }) => (dataset.draw ?? dataset.fade ?? dataset.travel!).split(" ").map(Number))
                .sort(([a], [b]) => a - b);
            const empty: string[] = [];
            let reached = 3;
            for (const [start, end] of [...ranges, [5, 5]]) {
                if (start > reached) empty.push(`${reached}-${start}`);
                reached = Math.max(reached, end);
            }
            return [scene.getAttribute("data-scene"), empty];
        }),
    );
    expect(Object.fromEntries(pauses)).toEqual({ wide: [], mid: [], tall: [] });
});

test("the train steams while it crosses, in both directions, and never at rest", async ({ page }) => {
    const opacity = async () => Number(await steam(page).getAttribute("opacity"));
    await openPaused(page);
    expect(await opacity()).toBe(0);
    await runUntil(page, 4.75);
    expect(await opacity()).toBeGreaterThan(0.5);
    await page.clock.runFor(1000);
    await expectSettled(page, LAST_STAGE);
    expect(await opacity()).toBe(0);
    await radio(page, 4).check();
    await page.clock.runFor(100);
    expect(await opacity()).toBeGreaterThan(0);
    await page.clock.runFor(SETTLE_TIME);
    await expectSettled(page, 4);
    expect(await opacity()).toBe(0);
});

test("the keyboard chooses the five stages", async ({ page }) => {
    await openPaused(page);
    await page.getByRole("link").last().focus();
    await page.keyboard.press("Tab");
    await expect(radio(page, 1)).toBeFocused();
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
    for (const stage of [1, 2, 3, 4, 5]) {
        await page.keyboard.press(stage === 1 ? "Space" : "ArrowRight");
        await expect(radio(page, stage)).toBeFocused();
        await expectChosen(page, stage);
        await page.clock.runFor(SETTLE_TIME);
        await expectSettled(page, stage);
    }
});

test("the pointer chooses the five stages", async ({ page }) => {
    await openPaused(page);
    for (const stage of [3, 5, 1, 4, 2]) {
        await radio(page, stage).click();
        await expectChosen(page, stage);
        await page.clock.runFor(SETTLE_TIME);
        await expectSettled(page, stage);
    }
});

test("each stage replaces the summary and fits on a small phone", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await openAtRest(page, "/");
    const description = page.locator("fieldset p:visible");
    await expect(description).toHaveText([home.summary]);
    for (const stage of [1, 2, 3, 4, 5]) {
        await radio(page, stage).click();
        await expectChosen(page, stage);
        await expect(description).toHaveText([home.stages[stage - 1].text]);
        await expectSettled(page, stage);
        expect(await auditLayout(page)).toMatchObject({ overflow: { x: 0, y: 0 }, cut: [], collisions: [] });
        expect((await page.locator("[data-scene]:visible").boundingBox())!.width).toBeGreaterThanOrEqual(320);
        const { width, height } = (await radio(page, stage).boundingBox())!;
        expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
    }
});

for (const { stage, from } of [
    { stage: 1, from: 2.2 },
    { stage: 5, from: 2.2 },
    { stage: 3, from: 4.6 },
    { stage: 5, from: 4.6 },
]) {
    test(`choosing stage ${stage} at ${from} interrupts the entrance without a jump`, async ({ page }) => {
        await openPaused(page);
        await runUntil(page, from);
        const before = await progress(page);
        await radio(page, stage).check();
        await expectChosen(page, stage);
        expect(await progress(page)).toEqual(before);
        await page.clock.runFor(16);
        const after = await progress(page);
        expect(after.min).toBeLessThan(before.max + 0.2);
        expect(after.max).toBeGreaterThan(before.min - 0.2);
        await page.clock.runFor(SETTLE_TIME);
        await expectSettled(page, stage);
    });
}

for (const { stage, from, wait } of [
    { stage: 3, from: 2.85, wait: 0 },
    { stage: 4, from: 3.8, wait: 240 },
]) {
    test(`the drawing never passes stage ${stage} when it is chosen just before`, async ({ page }) => {
        await openPaused(page);
        await runUntil(page, from);
        await page.clock.runFor(wait);
        expect((await progress(page)).min).toBeLessThan(stage);
        await radio(page, stage).check();
        for (let frame = 0; frame < 40; frame++) {
            await page.clock.runFor(16);
            expect((await progress(page)).min).toBeLessThanOrEqual(stage);
        }
        await expectSettled(page, stage);
    });
}

test("quick changes of direction keep the speed and end at the last stage", async ({ page }) => {
    await openPaused(page);
    await runUntil(page, LAST_STAGE);
    await radio(page, 1).check();
    await page.clock.runFor(240);
    const falling = await progress(page);
    await radio(page, 5).check();
    await page.clock.runFor(32);
    const turning = await progress(page);
    expect(turning.max).toBeLessThan(falling.max);
    expect(turning.max).toBeGreaterThan(falling.max - 0.4);
    await page.clock.runFor(160);
    await radio(page, 2).check();
    await page.clock.runFor(64);
    await radio(page, 4).check();
    await page.clock.runFor(SETTLE_TIME);
    await expectChosen(page, 4);
    await expectSettled(page, 4);
});

test("the spring stops at the stage from any moment of the entrance", () => {
    for (let time = 0; time <= INTRO_SECONDS; time += 0.05) {
        for (const target of [1, 2, 3, 4, 5]) {
            let motion = introAt(time);
            const side = Math.sign(motion.position - target);
            const sides = new Set<number>();
            for (let frame = 0; frame < 150; frame++) {
                motion = springStep(motion, target, 1 / 60);
                sides.add(Math.sign(motion.position - target));
            }
            if (side) expect(sides).not.toContain(-side);
            expect(motion).toEqual(rest(target));
        }
    }
});

test("the spring never crosses its stage when the direction changes in flight", () => {
    const crossed: string[] = [];
    for (const first of [1, 2, 3, 4, 5]) {
        for (const second of [1, 2, 3, 4, 5]) {
            for (let frames = 1; frames <= 60; frames++) {
                let motion = rest(3.4);
                for (const [target, duration] of [
                    [first, frames],
                    [second, frames],
                    [first, 150],
                ]) {
                    const side = Math.sign(motion.position - target);
                    for (let frame = 0; frame < duration; frame++) {
                        motion = springStep(motion, target, 1 / 60);
                        if (side && Math.sign(motion.position - target) === -side)
                            crossed.push(`${first} ${second} ${frames}`);
                    }
                }
                expect(motion).toEqual(rest(first));
            }
        }
    }
    expect(crossed).toEqual([]);
});

test("reduced motion shows the finished drawing and changes stage at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openPaused(page);
    await expectSettled(page, LAST_STAGE);
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
    await radio(page, 2).check();
    await expectChosen(page, 2);
    await expectSettled(page, 2);
});

for (const from of [1, 4.6]) {
    test(`turning on reduced motion at ${from} finishes the movement`, async ({ page }) => {
        await openPaused(page);
        await runUntil(page, from);
        await page.emulateMedia({ reducedMotion: "reduce" });
        await expect(page.locator("[data-reached]")).toHaveCount(LAST_STAGE);
        await expectSettled(page, LAST_STAGE);

        await page.emulateMedia({ reducedMotion: "no-preference" });
        await radio(page, 1).check();
        await page.clock.runFor(200);
        expect((await progress(page)).max).toBeGreaterThan(1.5);
        await page.emulateMedia({ reducedMotion: "reduce" });
        await expect(page.locator("[data-reached]")).toHaveCount(1);
        await expectSettled(page, 1);
    });
}

for (const from of [1, 4.6]) {
    test(`rotating at ${from} keeps the progress, the stage and the focus`, async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await openPaused(page);
        await runUntil(page, from);
        await radio(page, 4).focus();
        await page.keyboard.press("Space");
        await page.clock.runFor(200);
        const before = await progress(page);
        await page.setViewportSize({ width: 844, height: 390 });
        await expect(page.locator('[data-scene="mid"]')).toBeVisible();
        await expect(async () => {
            const after = await progress(page);
            expect(after.min).toBeLessThanOrEqual(before.max + 0.01);
            expect(after.max).toBeGreaterThanOrEqual(before.min - 0.01);
        }).toPass();
        await expectChosen(page, 4);
        await expect(radio(page, 4)).toBeFocused();
        await page.clock.runFor(SETTLE_TIME);
        await expectSettled(page, 4);
    });
}

test("the finished drawing appears if its script does not run", async ({ page }) => {
    await page.route("/", async route => {
        const response = await route.fetch();
        const body = await response.text();
        await route.fulfill({ response, body: body.replace(/<script type="module".*?<\/script>/s, "") });
    });
    await openPaused(page);
    await expect(drawing(page)).toHaveCSS("opacity", "0");
    await page.clock.runFor(3000);
    await expect(drawing(page)).toHaveCSS("opacity", "1");
    await expectPosition(page, LAST_STAGE);
});

test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    for (const { viewport, texts } of [
        { viewport: { width: 1440, height: 900 }, texts: home.stages.map(({ text }) => text) },
        { viewport: PHONE, texts: [home.summary] },
    ]) {
        test(`the drawing is finished and no control is offered at ${viewport.width} px`, async ({ page }) => {
            await page.setViewportSize(viewport);
            await page.goto("/");
            await expect(drawing(page)).toHaveCSS("opacity", "1");
            await expectSettled(page, LAST_STAGE);
            await expect(steam(page)).toHaveAttribute("opacity", "0");
            await expect(page.locator("input:visible")).toHaveCount(0);
            await expect(page.locator("fieldset p:visible")).toHaveText(texts);
        });
    }
});
