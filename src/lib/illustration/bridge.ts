import type { Point } from "./compositions.ts";
import { drawPerson } from "./figures.ts";
import { INK, INK_2, PAPER, SIENNA, path } from "./sheet.ts";
import type { Site } from "./site.ts";

const DECK = 7;
const RING = 10;

const personHeight = ({ unit, people }: Site) => 30 * unit * people;
const theodolite = ({ table, unit, people, deck }: Site) => ({
    x: table + 58 * people * unit,
    y: deck - 23 * people * unit,
});

function archOf({ piers, unit: u, deck }: Site) {
    const radius = (piers[1] - piers[0]) / 2 - 8 * u;
    const x = (piers[0] + piers[1]) / 2;
    const spring = deck + 16 * u + radius;
    const at = (angle: number, extra = 0): Point => [
        x + Math.cos(angle) * (radius + extra),
        spring + Math.sin(angle) * (radius + extra),
    ];
    return { x, radius, spring, at };
}

function drawBrief(site: Site) {
    const { table, deck, unit: u, people, line, curve, fill, group } = site;
    const width = 36 * people * u;
    const top = deck - 15 * people * u;
    const [left, right] = [table - width / 2, table + width / 2];
    group("brief", 0.3, 1);
    drawPerson(site, table - 30 * people * u, deck, personHeight(site), "reach", SIENNA);
    line(left, top - 2, right, top - 7 * u, "strong", 3, 0.3);
    line(left + 4, top - 2, right - 6, deck, "main", 1, 0.3);
    line(right - 4, top - 6 * u, left + 6, deck, "main", 1, 0.3);
    const [sheetLeft, sheetRight] = [table - width * 0.42, table + width * 0.3];
    fill(
        path`M${sheetLeft} ${top - 4}L${sheetRight} ${top - 9 * u}V${top - 7 * u}L${sheetLeft} ${top - 2}Z`,
        PAPER,
        1,
        0.7,
    );
    curve(
        [
            [sheetLeft, top - 4],
            [table - width * 0.56, top],
            [table - width * 0.52, top + 6 * u],
            [sheetLeft, top + 5 * u],
        ],
        "main",
        0.3,
    );
}

function drawLead(site: Site) {
    const { table, deck, unit: u, people, line, fill, group } = site;
    const { x, y } = theodolite(site);
    group("lead", 1, 1.35);
    drawPerson(site, table + 31 * people * u, deck, personHeight(site), "lean", INK, -1);
    line(x, y + 3, x - 9 * u, deck, "main", 2, 0.2);
    line(x, y + 3, x + 9 * u, deck, "main", 2, 0.2);
    line(x, y + 3, x + 1, deck, "thin", 1, 0.2);
    fill(path`M${x - 6 * u} ${y - 4 * u}h${12 * u}v${7 * u}h${-12 * u}Z`, INK, 0.88);
    fill(path`M${x + 6 * u} ${y - 2.6 * u}h${5 * u}v${3.6 * u}h${-5 * u}Z`, INK, 0.88);
}

function drawPlan(site: Site) {
    const { width, bleed, piers, deck, unit: u, dimension, mast, truss, groundAt, line, curve, group } = site;
    const { x: sightX, y: sightY } = theodolite(site);
    const arch = archOf(site);
    const mastTop = deck - mast.height - 12 * u;
    const dimensionY = deck - dimension;
    const guide = (x1: number, y1: number, x2: number, y2: number, jitter = 0.4) =>
        line(x1, y1, x2, y2, "guide", 0, jitter);

    group("plan", 1.1, 2);
    for (let x = sightX + 12 * u; x < width + bleed; x += 26) {
        guide(x, sightY, Math.min(x + 16, width + bleed), sightY, 0.2);
        guide(x + 20, sightY, x + 21.5, sightY, 0);
    }
    line(piers[0], dimensionY, piers[4], dimensionY, "thin", 8, 0.5);
    for (const x of piers) {
        line(x - 5, dimensionY + 5, x + 5, dimensionY - 5, "main", 0, 0.2);
        for (let y = dimensionY - 10; y < groundAt(x) + 12 * u; y += 22) {
            guide(x, y, x, y + 13, 0.2);
            guide(x, y + 16.5, x, y + 18, 0);
        }
    }
    curve(
        Array.from({ length: 41 }, (_, i) => arch.at(-Math.PI / 2 + (i / 40) * Math.PI * 2)),
        "guide",
        0.3,
    );
    guide(arch.x - arch.radius - 12, arch.spring, arch.x + arch.radius + 12, arch.spring, 0.3);
    guide(arch.x, arch.spring - arch.radius - 8, arch.x, arch.spring + 16 * u, 0.2);
    guide(mast.x - (mast.x - piers[3]) * 1.12, deck + 14 * u, mast.x, mastTop);
    guide(piers[4] + (piers[4] - mast.x) * 0.12, deck + 14 * u, mast.x, mastTop);
    guide(piers[2] - 20, deck - truss.height, piers[3] + 26, deck - truss.height);
    const panel = (piers[3] - piers[2]) / truss.panels;
    guide(piers[2], deck, piers[2] + panel * 1.15, deck - truss.height - 9 * u, 0.3);
    guide(piers[3], deck, piers[3] - panel * 1.15, deck - truss.height - 9 * u, 0.3);
    guide(piers[0] - 14 * u, deck, piers[4] + 14 * u, deck, 0.5);
    guide(piers[0] - 14 * u, deck + DECK * u, piers[4] + 14 * u, deck + DECK * u, 0.5);
    for (const t of [0.25, 0.5, 0.75]) {
        const x = piers[1] + 8 * u + (piers[2] - piers[1] - 8 * u) * t;
        guide(x, deck + DECK * u, x, groundAt(x));
    }
    guide(mast.x, mastTop, mast.x, groundAt(mast.x));
    guide(piers[1] - 10, deck + 46 * u, piers[2] + 14, deck + 46 * u);
}

function drawDeck({ deck, unit: u, line, fill }: Site, from: number, to: number) {
    const [left, right] = [from + 5 * u, to - 5 * u];
    fill(path`M${left} ${deck}H${right}V${deck + DECK * u}H${left}Z`, INK, 0.72);
    line(left, deck, right, deck, "strong", 1, 0.4);
    line(left, deck + DECK * u, right, deck + DECK * u, "main", 1, 0.4);
}

function drawUnderdeck({ deck, unit: u, line }: Site, from: number, to: number) {
    line(from, deck + (DECK + 5) * u, to, deck + (DECK + 5) * u, "thin", 2, 0.4);
}

function drawAbutment({ deck, unit: u, groundAt, line, fill, wash }: Site, from: number, to: number) {
    const base = Math.max(groundAt(from), groundAt(to)) + 24 * u;
    fill(path`M${from} ${deck + 1}H${to}V${base}H${from}Z`, "#e8dccb", 1);
    wash(path`M${from} ${deck}H${to}L${to + 2} ${base}L${from - 2} ${base + 5 * u}Z`, "#b07a4c", 0.5);
    line(from, deck, to, deck, "strong", 4, 0.3);
    line(from, deck, from, base, "main", 3, 0.4);
    line(to, deck, to, base, "main", 3, 0.4);
    for (let y = deck + 9 * u, row = 0; y < base; y += 9 * u, row++) {
        line(from, y, to, y, "thin", 0, 0.3);
        for (let x = from + (row % 2 ? 6 : 12) * u; x < to; x += 13 * u) line(x, y - 9 * u, x, y, "hair", 0, 0.2);
    }
}

function drawTrack({ deck, unit: u, line }: Site, from: number, to: number) {
    line(from, deck - 2 * u, to, deck - 2 * u, "main", 2, 0.3);
    for (let x = from; x < to; x += 9 * u) line(x, deck - 1.5 * u, x + 1, deck + 3 * u, "thin", 0, 0.2);
}

function drawStonePier(site: Site, x: number, width: number, top: number) {
    const { unit: u, groundAt, between, random, line } = site;
    const base = groundAt(x) + 4;
    line(x - width / 2 - 2 * u, base, x - width / 2, top, "main", 3, 0.5);
    line(x + width / 2 + 2 * u, base, x + width / 2, top, "main", 3, 0.5);
    for (let y = top + 9 * u; y < base; y += 9.5 * u) {
        if (random() < 0.82) line(x - width / 2, y, x + width / 2, y + between(-0.5, 0.5), "hair", 0, 0.3);
        if (random() < 0.7) {
            line(x + between(-width * 0.25, width * 0.25), y, x + between(-1, 1), y + 9 * u, "hair", 0, 0.2);
        }
    }
}

function drawArchSpan(site: Site) {
    const { piers, deck, unit: u, groundAt, random, line, curve, wash, group } = site;
    const [a, b] = piers;
    const { x: center, radius, spring, at } = archOf(site);
    const angles = Array.from({ length: 49 }, (_, i) => Math.PI + (i / 48) * Math.PI);
    const inside: Point[] = [];
    const outside: Point[] = [];

    group("span0", 3, 3.55);
    drawAbutment(site, a - 22 * u, a + 5 * u);
    angles.forEach((angle, i) => {
        const inner = at(angle);
        const outer = at(angle, RING * u);
        const aboveGround = inner[1] < groundAt(inner[0]);
        if (inner[1] < groundAt(inner[0]) + 6) inside.push(inner);
        const underDeck = outer[1] > deck + DECK * u && outer[0] > a && outer[0] < b;
        if (underDeck && outer[1] < groundAt(outer[0]) + 4) outside.push(outer);
        if (i % 2 || !aboveGround) return;
        line(...inner, ...at(angle, RING * u * 0.92), "thin", 0.5, 0.2);
        if (i === 48 || random() >= 0.42) return;
        const next = angles[i + 2];
        const [nextInner, nextOuter] = [at(next), at(next, RING * u)];
        wash(
            path`M${inner[0]} ${inner[1]}L${outer[0]} ${outer[1]}L${nextOuter[0]} ${nextOuter[1]}L${nextInner[0]} ${nextInner[1]}Z`,
            "#8e5530",
            0.55,
            "wash-fine",
        );
    });
    curve(inside, "strong", 0.4);
    for (const side of [outside.filter(([x]) => x < center), outside.filter(([x]) => x >= center)]) {
        if (side.length > 2) curve(side, "thin", 0.4);
    }
    drawStonePier(site, b, 17 * u, deck + DECK * u);
    for (let y = deck + 14 * u, row = 0; y < spring; y += 9 * u, row++) {
        for (let x = a + (row % 2) * 9 * u; x < b - 6 * u; x += 19 * u) {
            const middle = x + 9 * u;
            const inRing = Math.hypot(middle - center, y - spring) < radius + (RING + 5) * u;
            if (inRing || y > groundAt(middle) - 4 || random() < 0.2) continue;
            line(x, y, x + 17 * u, y, "hair", 0, 0.3);
            if (random() < 0.75) line(x, y - 9 * u, x, y, "hair", 0, 0.2);
        }
    }
    const intrados = angles
        .map(angle => at(angle))
        .filter(([x, y]) => y < groundAt(x))
        .reverse()
        .map(([x, y]) => path`L${x} ${y}`)
        .join("");
    wash(
        path`M${a - 6} ${deck + 4}H${b + 6 * u}L${b + 7 * u} ${groundAt(b)}H${b - 8 * u}V${spring}` +
            intrados +
            path`L${a - 6} ${groundAt(a) + 20 * u}Z`,
        "#b07a4c",
        0.4,
    );
    wash(
        path`M${b - 40 * u} ${deck + 8 * u}H${b + 6 * u}L${b + 7 * u} ${groundAt(b)}H${b - 8 * u}V${spring - 20 * u}Z`,
        "#8e5530",
        0.36,
    );
    for (let y = spring - 8 * u; y < groundAt(b); y += 4.2 * u) line(b + u, y, b + 7 * u, y - 3 * u, "hair", 0, 0.3);
    drawDeck(site, a, b);
}

function drawTrestleSpan(site: Site) {
    const { piers, deck, unit: u, trestleTier, groundAt, line, wash, group } = site;
    const [, a, b] = piers;
    const top = deck + DECK * u;
    const tier = trestleTier * u;
    const bents = [0.25, 0.5, 0.75, 1].map(t => a + 8 * u + (b - a - 8 * u) * t);

    group("span1", 3, 3.75);
    for (const x of bents) {
        const base = groundAt(x) + 3;
        line(x - 2.6 * u, base, x - 2.6 * u, top, "main", 4, 0.5);
        line(x + 2.6 * u, base, x + 2.6 * u, top, "main", 4, 0.5);
        line(x - 8 * u, base, x + 8 * u, base, "strong", 1, 0.3);
        wash(path`M${x - 3.5 * u} ${top}h${7 * u}V${base}h${-7 * u}Z`, "#c69561", 0.6);
    }
    bents.forEach((right, bay) => {
        const left = bay ? bents[bay - 1] : a + 9 * u;
        const floor = Math.min(groundAt(left), groundAt(right));
        for (let y = top + 2, row = 0; y + tier * 0.6 < floor; y += tier, row++) {
            const bottom = Math.min(y + tier, floor - 2);
            line(left, bottom, right, bottom, "main", 5, 0.4);
            line(left, bottom + 3 * u, right, bottom + 3 * u, "thin", 3, 0.3);
            line(left, bottom, right, y + 3, "thin", 1, 0.3);
            if ((bay + row) % 2 === 0) line(left, y + 3, right, bottom, "thin", 1, 0.3);
            if (bay === row && (bay === 1 || bay === 2)) {
                wash(
                    path`M${left - 3} ${y + 4 * u}L${right + 5} ${y - 3}L${right - 2} ${bottom + 6 * u}L${left + 5} ${bottom - 2}Z`,
                    "#c69561",
                    0.6,
                );
            } else if ((bay + row * 2) % 4 === 0) {
                wash(path`M${left} ${y}H${right}V${bottom}H${left}Z`, "#efcb97", 0.34);
            }
        }
    });
    line(a + 8 * u, top + 5 * u, b, top + 5 * u, "thin", 2, 0.4);
    drawDeck(site, a, b);
}

function drawLatticePier({ deck, unit: u, groundAt, line, wash }: Site, x: number) {
    const top = deck + DECK * u;
    const base = groundAt(x) + 2;
    const half = (y: number) => 6 * u + 5 * u * ((y - top) / (base - top));
    line(x - half(base), base, x - half(top), top, "main", 3, 0.4);
    line(x + half(base), base, x + half(top), top, "main", 3, 0.4);
    for (let y = top; y + 14 * u < base; y += 21 * u) {
        const next = Math.min(y + 21 * u, base);
        line(x - half(y), y, x + half(next), next, "hair", 1, 0.3);
        line(x + half(y), y, x - half(next), next, "hair", 1, 0.3);
        line(x - half(next), next, x + half(next), next, "thin", 1, 0.2);
    }
    line(x - 17 * u, base, x + 17 * u, base, "strong", 2, 0.4);
    line(x - 14 * u, base, x - 16 * u, base + 10 * u, "thin", 1, 0.3);
    line(x + 14 * u, base, x + 16 * u, base + 10 * u, "thin", 1, 0.3);
    wash(path`M${x - 8 * u} ${top}h${16 * u}L${x + 12 * u} ${base}h${-24 * u}Z`, "#9ea7ab", 0.42);
}

function drawTrussSpan(site: Site) {
    const { piers, deck, unit: u, truss, line, dot, wash, group } = site;
    const [, , a, b] = piers;
    const { panels } = truss;
    const top = deck - truss.height;
    const step = (b - a) / panels;

    group("span2", 3.05, 3.6);
    drawLatticePier(site, b);
    line(a + step * 0.9, top, b - step * 0.9, top, "strong", 5, 0.4);
    line(a + step * 0.9, top + 4 * u, b - step * 0.9, top + 4 * u, "thin", 3, 0.3);
    line(a + 2, deck, a + step, top, "strong", 3, 0.4);
    line(b - 2, deck, b - step, top, "strong", 3, 0.4);
    for (let i = 1; i < panels; i++) {
        const x = a + step * i;
        line(x - 1.2 * u, top, x - 1.2 * u, deck, "main", 3, 0.3);
        line(x + 1.4 * u, top, x + 1.4 * u, deck, "thin", 2, 0.3);
        dot(x, top + 2 * u, 2.4 * u, INK, 0.8);
        if (i !== panels / 2) line(x, top, i < panels / 2 ? x + step : x - step, deck, "main", 2, 0.3);
    }
    wash(
        path`M${a + 4} ${deck}L${a + step} ${top}L${a + step * 2.9} ${top + 3 * u}L${a + step * 3.3} ${deck}Z`,
        "#7f8b91",
        0.58,
    );
    wash(
        path`M${a + step * 4.1} ${deck}L${a + step * 4.4} ${top + 16 * u}L${a + step * 5.6} ${top + 8 * u}L${a + step * 5.2} ${deck}Z`,
        "#9ea7ab",
        0.42,
    );
    drawUnderdeck(site, a, b);
    drawDeck(site, a, b);
}

function drawCableSpan(site: Site) {
    const { width, bleed, piers, deck, unit: u, mast, groundAt, line, curve, wash, group } = site;
    const [first, , , a, b] = piers;
    const { x, cables } = mast;
    const top = deck - mast.height;
    const base = groundAt(x) + 3;

    group("mast", 3, 3.35);
    drawAbutment(site, b - 5 * u, b + 34 * u);
    drawTrack(site, b + 34 * u, width + bleed);
    drawTrack(site, first - 40 * u, first - 22 * u);
    line(x - 8 * u, base, x - 3 * u, top, "strong", 3, 0.4);
    line(x + 8 * u, base, x + 3 * u, top, "strong", 3, 0.4);
    line(x - 4 * u, top, x + 4 * u, top, "main", 4, 0.2);
    for (let y = top + 16 * u; y < deck - 20 * u; y += 14 * u) line(x - 4 * u, y, x + 4 * u, y, "hair", 0.5, 0.2);
    line(x - 7 * u, deck + 34 * u, x + 7 * u, deck + 34 * u, "main", 2, 0.3);
    line(x - 20 * u, base, x + 20 * u, base, "strong", 2, 0.4);

    group("span3", 3.3, 3.7);
    for (let i = 1; i <= cables; i++) {
        const y = top + 6 * u + (cables - i) * 9 * u;
        const ends = [x - ((x - a - 8 * u) * i) / cables, x + ((b - x - 8 * u) * i) / cables];
        for (const end of ends) {
            curve(
                [
                    [x, y],
                    [(x + end) / 2, (y + deck) / 2 + 3 * u],
                    [end, deck],
                ],
                i === cables ? "main" : "thin",
                0.4,
            );
        }
    }
    wash(path`M${x - 4 * u} ${top}h${8 * u}L${x + 9 * u} ${base}h${-18 * u}Z`, "#8e5530", 0.5);
    wash(path`M${x} ${top + 60 * u}L${x + (b - x) * 0.7} ${deck}H${x - (x - a) * 0.55}Z`, "#9ea7ab", 0.22);
    drawUnderdeck(site, a, b);
    drawDeck(site, a, b);
}

function drawCrews(site: Site) {
    const { deck, unit: u, people, crews, trestleTier, truss, mast, line, fill, group } = site;
    const size = u * people;
    const height = personHeight(site) * 0.92;
    const [arch, trestle, beam, cable] = crews;

    group("crew0", 3.5, 3.78);
    const hoist = arch + 22 * size;
    line(hoist - 13 * size, deck, hoist, deck - 46 * size, "main", 3, 0.3);
    line(hoist + 13 * size, deck, hoist, deck - 46 * size, "main", 3, 0.3);
    line(hoist, deck - 45 * size, hoist, deck - 22 * size, "thin", 0, 0.2);
    fill(path`M${hoist - 6 * size} ${deck - 22 * size}h${12 * size}v${9 * size}h${-12 * size}Z`, "#d9b892", 1, 0.9);
    drawPerson(site, arch, deck, height, "reach");
    drawPerson(site, arch + 42 * size, deck, height, "haul", INK, -1);

    group("crew1", 3.68, 3.95);
    const ladder = trestle - 30 * size;
    const platform = deck + DECK * u + trestleTier * u;
    line(ladder - 3.4 * size, deck - 10 * size, ladder - 6 * size, platform, "thin", 2, 0.2);
    line(ladder + 3.4 * size, deck - 10 * size, ladder + size, platform, "thin", 2, 0.2);
    for (let y = deck - 6 * size; y < platform - 3; y += 6 * size) {
        line(ladder - 4.4 * size, y, ladder + 2.4 * size, y, "hair", 0, 0.2);
    }
    drawPerson(site, ladder - 17 * size, platform, height, "reach");
    drawPerson(site, trestle, deck, height, "crouch");

    group("crew2", 3.55, 3.85);
    const chord = deck - truss.height;
    const [beamTop, beamBottom] = [chord - 21.4 * size, chord - 18.8 * size];
    fill(
        path`M${beam - 46 * size} ${beamTop}H${beam + 48 * size}V${beamBottom}H${beam - 46 * size}Z`,
        "#d9b892",
        1,
        0.8,
    );
    drawPerson(site, beam - 24 * size, chord, height, "carry");
    drawPerson(site, beam + 26 * size, chord, height, "carry");

    group("rig", 3.5, 3.7);
    const top = deck - mast.height + 4 * u;
    const seat = deck - mast.height * 0.5;
    const rope = mast.x - 15 * size;
    line(rope, top, mast.x, top, "main", 2, 0.2);
    line(rope, top, rope, seat, "thin", 0, 0.2);
    line(rope - 8 * size, seat, rope + 9 * size, seat, "strong", 0, 0.2);

    group("crew3", 3.72, 3.95);
    drawPerson(site, rope, seat, height, "reach");
    drawPerson(site, cable, deck, height, "haul");
    line(cable + 4.7 * size, deck - 24 * size, cable + 13 * size, deck - 74 * size, "hair", 0, 0.2);
}

function drawJoints(site: Site) {
    const { piers, deck, unit: u, line, fill, dot, group } = site;
    group("joints", 4, 4.4);
    piers.forEach((x, i) => {
        const from = x - (i === 0 ? 5 : 6) * u;
        const to = x + (i === 4 ? 5 : 6) * u;
        fill(path`M${from} ${deck}H${to}V${deck + DECK * u}H${from}Z`, INK, 0.72);
    });
    const rail = deck - 9 * u;
    for (let x = piers[0]; x <= piers[4]; x += 15 * u) {
        if (x < piers[2] - 4 || x > piers[3] + 4) line(x, deck, x, rail, "hair", 0.5, 0.2);
    }
    line(piers[0] - 6, rail, piers[2], rail, "thin", 3, 0.4);
    line(piers[3], rail, piers[4] + 6, rail, "thin", 3, 0.4);
    for (const x of piers) dot(x, deck + (DECK * u) / 2, 4 * u, SIENNA, 1, 0.7);
}

function drawTram(site: Site) {
    const { tram, deck, unit: u, people, line, fill, dot, group } = site;
    const [width, height] = [50 * u * people, 19 * u * people];
    const bottom = deck - 5 * u;
    const top = bottom - height;
    const [left, right] = [tram - width / 2, tram + width / 2];
    group("tram", 4.38, 4.48);
    fill(path`M${left} ${top}H${right}V${bottom}H${left}Z`, PAPER, 0.96);
    line(left, top, right, top, "strong", 4, 0.3);
    line(left, bottom, right, bottom, "strong", 2, 0.3);
    line(left, top, left, bottom, "main", 1, 0.2);
    line(right, top, right, bottom, "main", 1, 0.2);
    const pane = width / 4 - 5 * u;
    for (let i = 0; i < 4; i++) {
        const x = left + 5 * u + (i * (width - 6 * u)) / 4;
        fill(path`M${x} ${bottom - height * 0.78}h${pane}v${height * 0.42}h${-pane}Z`, "#e3b77e", 0.9, 0.6);
    }
    for (const t of [-0.32, 0.32]) dot(tram + width * t, bottom + 2 * u, 3.2 * u, INK, 0.9);
}

function drawReview(site: Site) {
    const { piers, deck, unit: u, people, plumb, line, fill, group } = site;
    const x = piers[2] - 15 * u;
    const footing = deck + 3 * u;
    const bob = deck + plumb;
    group("review", 4.2, 4.5);
    drawPerson(site, x - 10 * u * people, footing, personHeight(site), "reach", SIENNA);
    line(x, footing - 17 * u * people, x, bob, "sienna", 0, 0.15);
    fill(path`M${x - 3.4 * u} ${bob}h${6.8 * u}l${-3.4 * u} ${11 * u}Z`, SIENNA, 0.95);
}

function drawLeaders({ leaders, line, dot, group }: Site) {
    leaders.forEach(({ from, to, start }, i) => {
        group(`leader${i}`, start, start + 0.15);
        line(...from, ...to, "thin", 0, 0.8);
        dot(...to, 2, INK_2, 0.9);
    });
}

export function drawBridge(site: Site) {
    drawBrief(site);
    drawLead(site);
    drawPlan(site);
    drawArchSpan(site);
    drawTrestleSpan(site);
    drawTrussSpan(site);
    drawCableSpan(site);
    drawCrews(site);
    drawLeaders(site);
    drawJoints(site);
    drawTram(site);
    drawReview(site);
}
