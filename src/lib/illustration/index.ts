import { drawBridge } from "./bridge.ts";
import { compositions, type CompositionName } from "./compositions.ts";
import { drawLandscape } from "./landscape.ts";
import { type Group, PAPER, path } from "./sheet.ts";
import { createSite, type Site } from "./site.ts";

export { compositions, type CompositionName };

interface Box {
    x: number;
    y: number;
    width: number;
    height: number;
}

interface Layer {
    name: string;
    box: Box;
    start: number;
    end: number;
    markup: string;
}

const LINES_PER_BATCH = 104;
const LANDSCAPE_LINES = ["ground", "rocks"];
const TRAM_CROSSING = { start: 4.48, end: 5 };

const clip = (value: number) => Number(value.toFixed(3));

function batchStrokes({ strokes, batches: minimum }: Group) {
    const perGroup = strokes.length > 60 ? 4 : 1;
    const count = Math.max(minimum, perGroup, Math.round(strokes.length / LINES_PER_BATCH));
    const batches = new Map<string, { slot: number; stroke: Group["strokes"][number] }>();
    strokes.forEach((stroke, i) => {
        const slot = Math.floor((i / strokes.length) * count);
        const { color, width } = stroke.pass;
        const key = `${slot} ${color} ${width}`;
        const batch = batches.get(key);
        if (!batch) batches.set(key, { slot, stroke: { ...stroke } });
        else {
            batch.stroke.d += stroke.d;
            batch.stroke.length = Math.max(batch.stroke.length, stroke.length);
        }
    });
    return { count, batches: [...batches.values()] };
}

function renderStrokes(group: Group, unit: number) {
    const { count, batches } = batchStrokes(group);
    const duration = (group.end - group.start) / 2;
    return batches
        .map(({ slot, stroke: { pass, d, length } }) => {
            const start = group.start + (duration * slot) / count;
            const width = (pass.width * (unit < 1 ? 0.95 : 1)).toFixed(2);
            return `<path d="${d}" stroke="${pass.color}" stroke-width="${width}" opacity="${pass.opacity}" data-draw="${clip(start)} ${clip(start + duration)} ${Math.ceil(length)}"/>`;
        })
        .join("");
}

function renderGroup(group: Group, { unit, piers, tram }: Site) {
    const span = group.end - group.start;
    const fade = `${clip(group.start + span * 0.3)} ${clip(group.start + span * 0.65)}`;
    const fills = group.fills.length ? `<g data-fade="${fade}">${group.fills.join("")}</g>` : "";
    const travel =
        group.name === "tram"
            ? ` data-travel="${TRAM_CROSSING.start} ${TRAM_CROSSING.end} ${clip(piers[0] + 26 * unit - tram)}"`
            : "";
    return `<g data-part="${group.name}"${travel}>${fills}${renderStrokes(group, unit)}</g>`;
}

function renderFog(id: string, { width, bleed, unit }: Site, y: number, height: number, stops: [number, number][]) {
    const colors = stops.map(
        ([offset, opacity]) => `<stop offset="${offset}" stop-color="${PAPER}" stop-opacity="${opacity}"/>`,
    );
    return (
        `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${colors.join("")}</linearGradient>` +
        path`<rect x="${-bleed - 60}" y="${y}" width="${width + 2 * bleed + 120}" height="${height * unit}" fill="url(#` +
        `${id})"/>`
    );
}

function landscapeLayer(groups: Group[], site: Site): Layer {
    const { width, height, margin, deck, unit } = site;
    const [far, ...near] = groups;
    const drawing = (group: Group) => group.washes.join("") + group.fills.join("") + renderStrokes(group, unit);
    const midFog = renderFog("fog-mid", site, deck - 110 * unit, (height - deck) / unit + 160, [
        [0, 0],
        [0.27, 0.5],
        [0.55, 1],
        [1, 1],
    ]);
    return {
        name: "landscape",
        box: { x: -margin, y: 0, width: width + 2 * margin, height: Math.floor(height + 32 * unit) },
        start: near[0].start,
        end: near[0].end,
        markup: `<g filter="url(#haze)">${drawing(far)}</g>${midFog}${near.map(drawing).join("")}`,
    };
}

function washLayers(groups: Group[], site: Site): Layer[] {
    const { piers, unit: u, deck, height, mast, truss } = site;
    const parts = [
        { name: "span0", from: ["span0"], rise: 0 },
        { name: "span1", from: ["span1"], rise: 0 },
        { name: "span2", from: ["span2"], rise: truss.height },
        { name: "span3", from: ["mast", "span3"], rise: mast.height },
    ];
    return parts.map(({ name, from, rise }, i) => {
        const { start, end } = groups.find(group => group.name === name)!;
        const x = Math.round(piers[i] - 40 * u);
        const y = Math.round(deck - rise - 20 * u);
        return {
            name,
            box: { x, y, width: Math.round(piers[i + 1] + 48 * u) - x, height: height - y },
            start: clip(start + (end - start) * 0.45),
            end,
            markup: groups
                .filter(group => from.includes(group.name))
                .flatMap(group => group.washes)
                .join(""),
        };
    });
}

export function drawScene(name: CompositionName, parts?: string[]) {
    const site = createSite(compositions[name]);
    drawLandscape(site);
    const landscapeGroups = [...site.groups];
    const landscapeLines = landscapeGroups.filter(group => LANDSCAPE_LINES.includes(group.name));
    drawBridge(site);
    const bridgeGroups = site.groups.slice(landscapeGroups.length);
    const shown = parts ? bridgeGroups.filter(group => parts.includes(group.name)) : bridgeGroups;
    const { width, height, unit } = site;
    const ground = renderFog(`fog-${name}`, site, height - 96 * unit, 136, [
        [0, 0],
        [0.53, 0.55],
        [0.94, 1],
    ]);
    return {
        width,
        height,
        landscape: landscapeLayer(
            landscapeGroups.filter(group => !landscapeLines.includes(group)),
            site,
        ),
        washes: washLayers(bridgeGroups, site).filter(layer => !parts || parts.includes(layer.name)),
        lines: `<g fill="none" stroke-linecap="round">${[...landscapeLines, ...shown].map(group => renderGroup(group, site)).join("")}</g>${ground}`,
    };
}
