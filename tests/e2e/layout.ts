import type { Page } from "@playwright/test";

export async function openAtRest(page: Page, path: string) {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.evaluate(async () => {
        await document.fonts.ready;
        const images = [...document.images].filter(image => image.checkVisibility());
        await Promise.all(images.map(image => image.decode()));
    });
}

export function auditLayout(page: Page) {
    return page.evaluate(() => {
        const TOLERANCE = 1;
        const EMPTY_FONT_BOX = 0.15;
        const BLEEDING_PARTS = ["ground", "rocks", "plan", "track"];

        const root = document.documentElement;
        const place = ({ x, y, width, height }: DOMRect, inset = 0) =>
            new DOMRect(x + scrollX, y + scrollY + height * inset, width, height * (1 - 2 * inset));
        const boxOf = (element: Element) => place(element.getBoundingClientRect());
        const isText = ({ nodeType, textContent }: Node) => nodeType === Node.TEXT_NODE && !!textContent?.trim();
        const inkOf = (element: Element) =>
            [...element.childNodes].filter(isText).flatMap(node => {
                const range = document.createRange();
                range.selectNodeContents(node);
                return [...range.getClientRects()].map(rect => place(rect, EMPTY_FONT_BOX));
            });
        const nameOf = (element: Element) =>
            element.textContent?.trim() || element.id || element.getAttribute("data-part") || element.tagName;

        const visible = [...document.body.querySelectorAll("*")].filter(
            element =>
                element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
                !element.closest("legend"),
        );
        const boxes = (selector: string) =>
            visible.filter(element => element.matches(selector)).map(element => ({ element, rects: [boxOf(element)] }));
        const texts = visible
            .map(element => ({ element, rects: inkOf(element) }))
            .filter(({ rects }) => rects.length > 0);
        const links = boxes("a");
        const parts = boxes("[data-part]").filter(
            ({ element }) => !BLEEDING_PARTS.includes(element.getAttribute("data-part")!),
        );

        const framesOf = (element: Element) => {
            const frames = [new DOMRect(0, 0, innerWidth, root.scrollHeight)];
            for (
                let parent = element.parentElement;
                parent && parent !== document.body;
                parent = parent.parentElement
            ) {
                if (getComputedStyle(parent).overflow !== "visible") frames.push(boxOf(parent));
            }
            return frames;
        };
        const fits = (rect: DOMRect, frame: DOMRect) =>
            rect.left >= frame.left - TOLERANCE &&
            rect.right <= frame.right + TOLERANCE &&
            rect.top >= frame.top - TOLERANCE &&
            rect.bottom <= frame.bottom + TOLERANCE;
        const overlap = (a: DOMRect, b: DOMRect) =>
            Math.min(a.right, b.right) - Math.max(a.left, b.left) > TOLERANCE &&
            Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > TOLERANCE;

        const cut = [...texts, ...links, ...boxes("input"), ...parts].filter(({ element, rects }) =>
            framesOf(element).some(frame => rects.some(rect => !fits(rect, frame))),
        );
        const spans = parts.filter(({ element }) => element.matches("[data-part^=span]"));
        const intro = [...texts, ...links].filter(({ element }) => element.closest(".intro"));
        const covered = intro.flatMap(a =>
            spans
                .filter(b => a.rects.some(rect => b.rects.some(other => overlap(rect, other))))
                .map(b => `${nameOf(a.element)} / ${nameOf(b.element)}`),
        );
        const solid = [...texts, ...links, ...boxes("fieldset")];
        const collisions = solid.flatMap((a, i) =>
            solid
                .slice(i + 1)
                .filter(b => !a.element.contains(b.element) && !b.element.contains(a.element))
                .filter(b => a.rects.some(rect => b.rects.some(other => overlap(rect, other))))
                .map(b => `${nameOf(a.element)} / ${nameOf(b.element)}`),
        );
        return {
            overflow: { x: root.scrollWidth - innerWidth, y: root.scrollHeight - innerHeight },
            texts: texts.map(({ element }) => nameOf(element)),
            cut: cut.map(({ element }) => nameOf(element)),
            collisions: [...collisions, ...covered],
        };
    });
}
