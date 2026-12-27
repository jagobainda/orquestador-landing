import type { Point } from "./compositions.ts";
import { drawCrews, personHeight } from "./crews.ts";
import { drawPerson } from "./figures.ts";
import { arcadeOf, buildTime, CORNICE, DECK, GAP } from "./arcade.ts";
import { INK, INK_2, PAPER, RUST, SIENNA, path } from "./sheet.ts";
import type { Site } from "./site.ts";

const REVIEWER = 1.3;

const theodolite = ({ table, unit, people, deck }: Site) => ({
    x: table + 58 * people * unit,
    y: deck - 23 * people * unit,
});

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
    const { width, bleed, banks, bays, joints, deck, unit: u, dimension, tiers, groundAt, line, curve, group } = site;
    const { x: sightX, y: sightY } = theodolite(site);
    const { bay, count, topOf, openingAt } = arcadeOf(site);
    const [start, end] = banks;
    const dimensionY = deck - dimension;
    const guide = (x1: number, y1: number, x2: number, y2: number, jitter = 0.4) =>
        line(x1, y1, x2, y2, "guide", 0, jitter);

    group("plan", 1.1, 2);
    for (let x = sightX + 12 * u; x < width + bleed; x += 26) {
        guide(x, sightY, Math.min(x + 16, width + bleed), sightY, 0.2);
        guide(x + 20, sightY, x + 21.5, sightY, 0);
    }
    line(start, dimensionY, end, dimensionY, "thin", 8, 0.5);
    for (const x of joints) {
        line(x - 5, dimensionY + 5, x + 5, dimensionY - 5, "main", 0, 0.2);
        for (let y = dimensionY - 10; y < groundAt(x) + 12 * u; y += 22) {
            guide(x, y, x, y + 13, 0.2);
            guide(x, y + 16.5, x, y + 18, 0);
        }
    }
    guide(start - 14 * u, deck, end + 14 * u, deck, 0.5);
    guide(start - 14 * u, deck + DECK * u, end + 14 * u, deck + DECK * u, 0.5);
    for (const tier of tiers.keys()) {
        for (let i = 0; i < count; i++) {
            const { center, left, right, spring, arch } = openingAt(i, tier);
            if (arch.length < 3) continue;
            if (tier) guide(center - bay / 2, topOf(tier), center + bay / 2, topOf(tier), 0.3);
            if (tier || i % bays !== 1) curve(arch, "guide", 0.3);
            else {
                const half = (right - left) / 2;
                const circle = Array.from({ length: 17 }, (_, k): Point => {
                    const angle = (k / 16) * Math.PI * 2 - Math.PI / 2;
                    return [center + Math.cos(angle) * half, spring + Math.sin(angle) * half];
                });
                curve(circle, "guide", 0.3);
            }
        }
    }
    for (let x = start + bay; x < end - 1; x += bay) guide(x, deck, x, groundAt(x), 0.3);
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

function drawBay(site: Site, index: number, tier: number) {
    const { joints, unit: u, random, between, line, curve, wash } = site;
    const { bay, notch, topOf, openingAt, floorAt } = arcadeOf(site);
    const { center, left, right, spring, arch } = openingAt(index, tier);
    const [start, end, top] = [center - bay / 2, center + bay / 2, topOf(tier)];
    const outline = (points: Point[]) => `M${points.map(([x, y]) => path`${x} ${y}`).join("L")}Z`;
    const along = (from: number, to: number) =>
        Array.from({ length: 9 }, (_, i): Point => {
            const x = from + ((to - from) * i) / 8;
            return [x, Math.max(top, floorAt(x, tier + 1))];
        });
    const cut = (x: number, side: number): Point[] =>
        tier === 0 && joints.slice(1, -1).some(joint => Math.abs(joint - x) < 1)
            ? [
                  ...notch.flatMap(([reach, from, to]): Point[] => [
                      [x + side * reach, top + from],
                      [x + side * reach, top + to],
                  ]),
                  [x, top + notch[notch.length - 1][2]],
              ]
            : [[x, top]];
    const open = arch.length > 2;
    const hole = open ? outline([...arch, ...along(arch[0][0], arch.at(-1)![0]).toReversed()].toReversed()) : "";
    wash(
        outline([...cut(start, 1).toReversed(), ...cut(end, -1), ...along(start, end).toReversed()]) + hole,
        "#c69561",
        between(0.3, 0.46),
        "wash-fine",
    );
    if (!open) return;

    const [leftFoot, rightFoot] = [floorAt(left, tier + 1), floorAt(right, tier + 1)];
    const depth = 6 * u;
    if (rightFoot > spring) {
        line(right, rightFoot, right, spring, "main", 2, 0.4);
        if (random() < 0.7) {
            wash(outline([[right, spring], [end, spring], ...along(right, end).toReversed()]), "#b07a4c", 0.34);
        }
    }
    curve(arch, "strong", 0.3);
    const near = arch.filter(([x]) => x < center + bay * 0.12);
    if (leftFoot > spring && near.length > 1) {
        const inner = near.map(([x, y]): Point => [x + depth, y + depth * 0.4]);
        line(left, leftFoot, left, spring, "main", 2, 0.4);
        curve([[left + depth, leftFoot], ...inner], "hair", 0.3);
        wash(
            outline([[left, leftFoot], ...near, ...inner.toReversed(), [left + depth, leftFoot]]),
            RUST,
            0.5,
            "wash-fine",
        );
        for (let y = spring; y < leftFoot - 2; y += 5 * u) line(left, y + 2 * u, left + depth, y, "hair", 0, 0.2);
    }
    arch.forEach(([x, y], i) => {
        if (i % 2) return;
        const [dx, dy] = [(x - center) / (bay / 2), (y - spring) / (bay / 2)];
        line(x, y, x + dx * 6 * u, y + dy * 6 * u, "hair", 0, 0.2);
    });
    for (let y = spring + 6 * u; y < Math.min(leftFoot, rightFoot) - 3; y += 9 * u) {
        if (random() < 0.7) line(start, y, left, y, "hair", 0, 0.3);
        if (random() < 0.7) line(right, y, end, y, "hair", 0, 0.3);
    }
}

function drawWalkway(site: Site, part: number, tier: number) {
    const { joints, unit: u, groundAt, line, fill } = site;
    const y = arcadeOf(site).topOf(tier);
    const clear: number[] = [];
    for (let x = joints[part] + 3 * u; x <= joints[part + 1] - 3 * u; x += 3) if (groundAt(x) > y) clear.push(x);
    if (clear.length < 5) return;
    const [from, to] = [clear[0], clear.at(-1)!];
    fill(path`M${from} ${y}H${to}V${y + CORNICE * u}H${from}Z`, "#e8dccb", 1);
    line(from, y, to, y, "strong", 2, 0.4);
    line(from, y + CORNICE * u, to, y + CORNICE * u, "thin", 2, 0.3);
}

function drawPart(site: Site, part: number) {
    const { banks, bays, joints, tiers, deck, unit: u, line, fill, group } = site;
    const [left, right] = banks;
    const from = joints[part] + (part === 0 ? 0 : GAP * u);
    const to = joints[part + 1] - (part === 3 ? 0 : GAP * u);
    for (let tier = tiers.length - 1; tier >= 0; tier--) {
        const { start, end } = buildTime(part, tier, site);
        group(`span${part}tier${tier}`, start, end, 8);
        if (tier === 0 && part === 0) drawAbutment(site, left - 24 * u, left + 4 * u);
        if (tier === 0 && part === 3) drawAbutment(site, right - 4 * u, right + 24 * u);
        for (let bay = 0; bay < bays; bay++) drawBay(site, part * bays + bay, tier);
        if (tier) drawWalkway(site, part, tier);
    }
    const { end } = buildTime(part, 0, site);
    group(`deck${part}`, end - 0.14, end + 0.05);
    fill(path`M${from} ${deck}H${to}V${deck + DECK * u}H${from}Z`, INK, 0.72);
    line(from, deck, to, deck, "strong", 1, 0.4);
    line(from, deck + DECK * u, to, deck + DECK * u, "main", 1, 0.4);
}

function drawTracks(site: Site) {
    const { width, bleed, banks, unit: u, group } = site;
    group("track", 3, 3.35);
    drawTrack(site, banks[0] - 42 * u, banks[0] - 24 * u);
    drawTrack(site, banks[1] + 24 * u, width + bleed);
}

function drawJoints(site: Site) {
    const { banks, joints, deck, unit: u, people, line, fill, dot, group } = site;
    const { notch, topOf } = arcadeOf(site);
    const rail = deck - 11 * u * people;
    group("joints", 4, 4.3);
    for (const x of joints.slice(1, -1)) {
        for (const [reach, from, to] of notch) {
            const [left, right] = [x - reach, x + reach];
            const [top, bottom] = [topOf(0) + from, topOf(0) + to];
            fill(path`M${left} ${top}H${right}V${bottom}H${left}Z`, "#e2ccb1", 1);
            line(left, bottom, right, bottom, "hair", 0, 0.3);
            for (const side of [left, right]) line(side, top, side, bottom, "hair", 0, 0.2);
        }
        fill(path`M${x - GAP * u} ${deck}h${2 * GAP * u}v${DECK * u}h${-2 * GAP * u}Z`, INK, 0.72);
        line(x - GAP * u, deck, x + GAP * u, deck, "strong", 3, 0.3);
        line(x - GAP * u, deck + DECK * u, x + GAP * u, deck + DECK * u, "main", 3, 0.3);
    }
    for (let x = banks[0]; x <= banks[1]; x += 12 * u) line(x, deck, x, rail, "hair", 0.5, 0.2);
    line(banks[0] - 6, rail, banks[1] + 6, rail, "thin", 3, 0.4);
    for (const x of joints) dot(x, deck + (DECK * u) / 2, 2.4 * u, PAPER, 1, 0.8);
}

function drawTram(site: Site) {
    const { tram, deck, unit: u, people, line, fill, dot, group } = site;
    const size = u * people;
    const [car, height, gap] = [44 * size, 24 * size, 4 * size];
    const bottom = deck - 4 * size;
    const top = bottom - height;
    const first = tram.x - (tram.cars * (car + gap) - gap) / 2;
    group("tram", 4.38, 4.48);
    for (let i = 0; i < tram.cars; i++) {
        const left = first + i * (car + gap);
        const right = left + car;
        if (i) line(left - gap, bottom - 3 * size, left, bottom - 3 * size, "main", 0, 0.2);
        fill(path`M${left} ${top}H${right}V${bottom}H${left}Z`, PAPER, 0.96);
        line(left, top, right, top, "strong", 2, 0.3);
        line(left, bottom, right, bottom, "strong", 1, 0.3);
        line(left, top, left, bottom, "main", 1, 0.2);
        line(right, top, right, bottom, "main", 1, 0.2);
        for (let pane = 0; pane < 3; pane++) {
            const x = left + (4 + pane * 13) * size;
            fill(path`M${x} ${top + 5 * size}h${10 * size}v${9 * size}h${-10 * size}Z`, "#e3b77e", 0.9, 0.6);
        }
        for (const t of [0.2, 0.8]) dot(left + car * t, bottom + 1.6 * size, 3 * size, INK, 0.9);
    }
}

function drawReview(site: Site) {
    const { banks, reviews, deck, unit: u, groundAt, line, fill, group } = site;
    const { bay, topOf } = arcadeOf(site);
    const height = personHeight(site) * REVIEWER;
    reviews.forEach((position, part) => {
        const x = banks[0] + position * bay;
        const bob = Math.min(topOf(1), groundAt(x)) - 34 * u;
        group(`review${part}`, 4.15 + part * 0.08, 4.4 + part * 0.08);
        drawPerson(site, x - height * 0.32, deck, height, "reach", RUST);
        line(x, deck - height * 0.57, x, bob, "rust", 0, 0.15);
        fill(path`M${x - 5 * u} ${bob}h${10 * u}l${-5 * u} ${14 * u}Z`, RUST, 1);
    });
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
    drawTracks(site);
    for (const part of [0, 1, 2, 3]) drawPart(site, part);
    drawCrews(site);
    drawLeaders(site);
    drawJoints(site);
    drawTram(site);
    drawReview(site);
}
