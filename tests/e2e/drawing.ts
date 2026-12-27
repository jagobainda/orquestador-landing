import { expect, type Page } from "@playwright/test";

export async function openPaused(page: Page) {
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await page.goto("/");
}

export async function runUntil(page: Page, position: number) {
    await expect(async () => {
        await page.clock.runFor(16);
        expect((await progress(page)).min).toBeGreaterThanOrEqual(position);
    }).toPass({ intervals: [0] });
}

export function progress(page: Page) {
    return page.evaluate(() => {
        const scene = [...document.querySelectorAll<HTMLElement>("[data-scene]")].find(
            ({ offsetParent }) => offsetParent,
        )!;
        const numbers = (value = "") => value.split(" ").map(Number);
        const strokes = [...scene.querySelectorAll<SVGPathElement>("[data-draw]")].map(path => {
            const [start, end, length] = numbers(path.dataset.draw);
            const { visibility, strokeDasharray, strokeDashoffset } = getComputedStyle(path);
            const drawn = strokeDasharray === "none" ? 1 : 1 - parseFloat(strokeDashoffset) / length;
            return { start, end, done: visibility === "hidden" ? 0 : drawn };
        });
        const fades = [...scene.querySelectorAll<HTMLElement | SVGElement>("[data-fade]")].map(element => {
            const [start, end] = numbers(element.dataset.fade);
            return { start, end, done: Number(getComputedStyle(element).opacity) };
        });
        const travels = [...scene.querySelectorAll<SVGGElement>("[data-travel]")].map(group => {
            const [start, end, offset] = numbers(group.dataset.travel);
            const shift = group.transform.baseVal.consolidate()?.matrix.e ?? 0;
            return { start, end, done: 1 - shift / offset };
        });
        const parts = [...strokes, ...fades, ...travels].map(part => ({ ...part, done: Number(part.done.toFixed(4)) }));
        const reached = ({ start, end, done }: (typeof parts)[number]) => start + done * (end - start);
        return {
            min: Math.max(0, ...parts.filter(({ done }) => done > 0).map(reached)),
            max: Math.min(5, ...parts.filter(({ done }) => done < 1).map(reached)),
        };
    });
}

export async function expectPosition(page: Page, position: number) {
    const { min, max } = await progress(page);
    expect(min).toBeLessThanOrEqual(position + 0.01);
    expect(max).toBeGreaterThanOrEqual(position - 0.01);
}
