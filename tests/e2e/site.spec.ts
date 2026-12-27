import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { serializeJsonLd } from "../../src/lib/seo";

async function checkPage(page: Page) {
    await expect(page).toHaveTitle(/\S/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\S/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/\S/);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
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
