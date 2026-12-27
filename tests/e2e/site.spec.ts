import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import index from "../../src/content/pages/index.json" with { type: "json" };
import { serializeJsonLd } from "../../src/lib/seo";
import { openAtRest } from "./layout";

const SITE = "https://orquestador.jagoba.dev";
const REPO = "https://github.com/jagobainda/orquestador";
const VIEWPORTS = [
    { width: 1440, height: 900 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 360, height: 740 },
];
const DRAWING_VIEWPORTS = [...VIEWPORTS.slice(0, 3), { width: 844, height: 390 }];
const LAYERS = ["landscape", "span0", "span1", "span2", "span3"];

const layerOf = (url: string) => url.match(/\/(landscape|span\d)\./)?.[1];

async function expectAccessible(page: Page) {
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
}

async function checkPage(page: Page) {
    await expect(page).toHaveTitle(/\S/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\S/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/\S/);
    await expectAccessible(page);
}

test("home loads without console errors or third-party requests", async ({ page, baseURL }) => {
    const problems: string[] = [];
    page.on("pageerror", error => problems.push(error.message));
    page.on("console", message => {
        if (message.type() === "error") problems.push(message.text());
    });
    await page.route(
        url => url.origin !== baseURL,
        route => {
            problems.push(route.request().url());
            return route.abort();
        },
    );
    expect((await page.goto("/"))?.status()).toBe(200);
    await checkPage(page);
    expect(problems).toEqual([]);
});

test("unknown routes return a noindex 404", async ({ page }) => {
    expect((await page.goto("/this-page-does-not-exist"))?.status()).toBe(404);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    await expect(page.locator('link[rel="canonical"], meta[property^="og:"]')).toHaveCount(0);
    await checkPage(page);
});

test("JSON-LD cannot close its script element", async ({ page }) => {
    const data = { name: "</script><script>document.title = 'injected'</script>" };
    await page.setContent(`<title>safe</title><script type="application/ld+json">${serializeJsonLd(data)}</script>`);
    const scripts = page.locator("script");
    await expect(scripts).toHaveCount(1);
    expect(JSON.parse(await scripts.innerHTML())).toEqual(data);
    await expect(page).toHaveTitle("safe");
});

test("links lead to the product, its guide and its author", async ({ page }) => {
    await page.goto("/");
    const links = await page.getByRole("link").evaluateAll(links => links.map(link => link.getAttribute("href")));
    expect(links).toEqual(["/", "https://jagoba.dev", `${REPO}/releases/latest`, REPO, `${REPO}/blob/main/INSTALL.md`]);
    await page.goto("/this-page-does-not-exist");
    await page.getByRole("main").getByRole("link").click();
    await expect(page).toHaveURL("/");
});

test("only the links that leave the site open a new tab", async ({ page }) => {
    for (const path of ["/", "/this-page-does-not-exist"]) {
        await page.goto(path);
        const links = await page
            .getByRole("link")
            .evaluateAll(links => links.map(link => ["href", "target", "rel"].map(name => link.getAttribute(name))));
        expect(links.length).toBeGreaterThan(1);
        for (const [href, ...attributes] of links) {
            expect(attributes, href!).toEqual(href!.startsWith("http") ? ["_blank", "noopener"] : [null, null]);
        }
    }
});

test("search engines get the copy and the production address", async ({ page, request }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(index.title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", index.description);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE}/`);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", `${SITE}/`);
    const image = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(image).toBe(`${SITE}/og-image.png`);
    expect((await request.get(new URL(image!).pathname)).ok()).toBe(true);

    expect(await (await request.get("/robots.txt")).text()).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
    const locations = async (path: string) =>
        [...(await (await request.get(path)).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(([, location]) => location);
    expect(await locations("/sitemap-index.xml")).toEqual([`${SITE}/sitemap-0.xml`]);
    expect(await locations("/sitemap-0.xml")).toEqual([`${SITE}/`]);
});

for (const viewport of VIEWPORTS) {
    test(`axe finds nothing at ${viewport.width} px`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await openAtRest(page, "/");
        await expectAccessible(page);
        await page.getByRole("radio").nth(2).check();
        await expectAccessible(page);
        await openAtRest(page, "/this-page-does-not-exist");
        await expectAccessible(page);
    });
}

for (const javaScriptEnabled of [true, false]) {
    test.describe(`with JavaScript ${javaScriptEnabled ? "on" : "off"}`, () => {
        test.use({ javaScriptEnabled });

        for (const viewport of DRAWING_VIEWPORTS) {
            test(`only the visible drawing is downloaded at ${viewport.width} px`, async ({ page }) => {
                const downloads: string[] = [];
                page.on("request", request => {
                    const layer = layerOf(request.url());
                    if (layer) downloads.push(layer);
                });
                await page.setViewportSize(viewport);
                await page.goto("/");
                expect(downloads.sort()).toEqual(LAYERS);
                const visible = page.locator("[data-scene]:visible img");
                const sources = await visible.evaluateAll(images =>
                    images.map(image => (image as HTMLImageElement).currentSrc),
                );
                expect(sources.map(layerOf)).toEqual(LAYERS);
            });
        }
    });
}
