import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium, type Page } from "@playwright/test";
import home from "../src/content/landing/home.json" with { type: "json" };
import { washFilters } from "../src/lib/illustration/filters.ts";
import { compositions, drawScene, type CompositionName } from "../src/lib/illustration/index.ts";
import { INK, PAPER, SIENNA } from "../src/lib/illustration/sheet.ts";

const ILLUSTRATION = "src/assets/illustration";
const SCALE = { wide: 2, mid: 3, tall: 3 };
const TILE = 128;

type Layer = ReturnType<typeof drawScene>["landscape"];

const styles = "<style>*{margin:0}html,body{background:transparent}svg{display:block}</style>";

function layerDocument({ box, markup, name }: Layer, unit: number) {
    const viewBox = `${box.x} ${box.y} ${box.width} ${box.height}`;
    const edge = `<linearGradient id="edge"><stop offset="0" stop-color="#000"/><stop offset=".04" stop-color="#fff"/><stop offset=".96" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="edges"><rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" fill="url(#edge)"/></mask>`;
    const mask = name === "landscape" ? ' mask="url(#edges)"' : "";
    return `${styles}<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${box.width}" height="${box.height}"><defs>${washFilters(unit)}${edge}</defs><g fill="none" stroke-linecap="round"${mask}>${markup}</g></svg>`;
}

async function toWebp(page: Page, png: Buffer, quality: number) {
    const url = await page.evaluate(
        async ([source, webpQuality]) => {
            const image = new Image();
            image.src = `data:image/png;base64,${source}`;
            await image.decode();
            const canvas = document.createElement("canvas");
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            canvas.getContext("2d")!.drawImage(image, 0, 0);
            return canvas.toDataURL("image/webp", webpQuality);
        },
        [png.toString("base64"), quality] as const,
    );
    return fromDataUrl(url);
}

function renderTile(page: Page, color: number[], step: number, cutoff: number, strength: number) {
    return page.evaluate(
        ([size, rgb, step, cutoff, strength]) => {
            const canvas = document.createElement("canvas");
            canvas.width = canvas.height = size;
            const context = canvas.getContext("2d")!;
            const image = context.createImageData(size, size);
            let seed = 7;
            for (let i = 0; i < image.data.length; i += 4) {
                seed = (seed * 16807) % 2147483647;
                const alpha = Math.max(0, seed / 2147483647 - cutoff) * strength;
                image.data.set([...rgb, Math.round(alpha / step) * step], i);
            }
            context.putImageData(image, 0, 0);
            return canvas.toDataURL("image/webp", 1);
        },
        [TILE, color, step, cutoff, strength] as const,
    );
}

const fromDataUrl = (url: string) => Buffer.from(url.split(",")[1], "base64");

function socialDocument(mark: string, tooth: string) {
    const { width, height, unit } = compositions.wide;
    const { landscape, washes, lines } = drawScene("wide");
    const names = home.notes.wide
        .filter(({ kind }) => kind === "name")
        .map(({ text, x, y }) => `<b style="left:${(x / width) * 100}%;top:${(y / height) * 100}%">${text}</b>`);
    return `<!doctype html><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Architects+Daughter&family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300&display=block">
<style>
* { box-sizing: border-box; margin: 0 }
body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: ${PAPER}; color: ${INK} }
.art { position: absolute; bottom: -14px; width: 1200px; aspect-ratio: ${width} / ${height} }
svg { position: absolute; width: 100%; height: 100%; overflow: visible }
[data-part^="leader"] { display: none }
.tooth { position: absolute; inset: 0; background: url(${tooth}) }
b:nth-of-type(3) { margin-left: -8px }
b { position: absolute; translate: -50% -100%; font: 400 26px/1.2 "Architects Daughter"; text-shadow: 0 0 5px ${PAPER}, 0 0 9px ${PAPER} }
header { position: absolute; top: 34px; left: 56px; display: flex; gap: .4em; align-items: center; font: 400 40px/1 "Cormorant Garamond"; letter-spacing: .01em }
header img { width: 1em }
h1 { position: absolute; top: 92px; left: 56px; font: 300 72px/1 "Cormorant Garamond"; letter-spacing: -.012em }
em { color: ${SIENNA} }
</style>
<div class="art"><svg viewBox="0 0 ${width} ${height}"><defs>${washFilters(unit)}</defs><g fill="none" stroke-linecap="round">${landscape.markup}${washes.map(({ markup }) => markup).join("")}</g>${lines}</svg><div class="tooth"></div>${names.join("")}</div>
<header><img src="data:image/svg+xml;base64,${mark}">orquestador</header>
<h1>One task in Claude Code.<br>A <em>crew</em> of models builds it.</h1>`;
}

const browser = await chromium.launch();
try {
    for (const name of Object.keys(compositions) as CompositionName[]) {
        const { landscape, washes } = drawScene(name);
        await mkdir(`${ILLUSTRATION}/${name}`, { recursive: true });
        const page = await browser.newPage({ deviceScaleFactor: SCALE[name] });
        for (const layer of [landscape, ...washes]) {
            await page.setViewportSize({ width: layer.box.width, height: layer.box.height });
            await page.setContent(layerDocument(layer, compositions[name].unit));
            const png = await page.screenshot({ omitBackground: true });
            await writeFile(`${ILLUSTRATION}/${name}/${layer.name}.webp`, await toWebp(page, png, 0.95));
        }
        await page.close();
    }
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    const tooth = await renderTile(page, [247, 245, 240], 25, 0.55, 330);
    const paper = await renderTile(page, [115, 105, 90], 3, 0, 13);
    await writeFile(`${ILLUSTRATION}/tooth.webp`, fromDataUrl(tooth));
    await writeFile(`${ILLUSTRATION}/paper.webp`, fromDataUrl(paper));

    const mark = await readFile("public/favicon.svg", "base64");
    await page.setContent(socialDocument(mark, tooth), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "public/og-image.png" });

    await page.setViewportSize({ width: 180, height: 180 });
    await page.setContent(
        `<body style="margin:0;background:${PAPER}"><img src="data:image/svg+xml;base64,${mark}" style="display:block;width:140px;padding:20px">`,
        { waitUntil: "load" },
    );
    await page.screenshot({ path: "public/apple-touch-icon.png" });
} finally {
    await browser.close();
}
