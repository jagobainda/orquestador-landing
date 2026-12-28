import type { Point } from "./compositions.ts";
import { drawCrews, personHeight } from "./crews.ts";
import { drawPerson } from "./figures.ts";
import { ABUTMENT, arcadeOf, buildTime, CORNICE, DECK, GAP } from "./arcade.ts";
import { INK, INK_2, PAPER, RUST, SIENNA, path } from "./sheet.ts";
import type { Site } from "./site.ts";

const REVIEWER = 1.3;
const OPEN_COURSES = 3;
const CLOSING = ["#e2ccb1", "#dcc3a4", "#e6d3bb"];
const STONE_TINTS: [color: string, opacity: number][] = [
    ["#b07a4c", 0.24],
    [RUST, 0.14],
    ["#8a7a66", 0.18],
];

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
    const { width, bleed, banks, bays, joints, deck, unit: u, dimension, tiers, line, curve, group } = site;
    const { x: sightX, y: sightY } = theodolite(site);
    const { bay, count, topOf, floorAt, wallOf, openingAt } = arcadeOf(site);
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
        for (let y = dimensionY - 10; y < deck; y += 22) {
            guide(x, y, x, y + 13, 0.2);
            guide(x, y + 16.5, x, y + 18, 0);
        }
    }
    guide(start - 14 * u, deck, end + 14 * u, deck, 0.5);
    guide(start - 14 * u, deck + DECK * u, end + 14 * u, deck + DECK * u, 0.5);
    for (const tier of tiers.keys()) {
        for (let i = 0; i < count; i++) {
            const { center, left, right, spring, arch } = openingAt(i, tier);
            if (!arch.length) continue;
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
    for (let i = 1; i < count; i++) {
        const x = start + i * bay;
        for (const tier of tiers.keys()) {
            const { top, course } = wallOf(tier);
            for (let y = top; y < floorAt(x, tier + 1) - 2; y += 2 * course) {
                guide(x, y, x, Math.min(y + course, floorAt(x, tier + 1)), 0.2);
            }
        }
    }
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

const outline = (points: Point[]) => `M${points.map(([x, y]) => path`${x} ${y}`).join("L")}Z`;

function washStones({ random, wash }: Site, stones: Point[][]) {
    const tinted = STONE_TINTS.map((): string[] => []);
    for (const stone of stones) tinted[Math.floor(random() * (STONE_TINTS.length + 1))]?.push(outline(stone));
    tinted.forEach((outlines, i) => {
        if (outlines.length) wash(outlines.join(""), ...STONE_TINTS[i], "wash-fine");
    });
}

function drawWall(site: Site, index: number, tier: number) {
    const { bays, tiers, line } = site;
    const { bay, count, wallOf, insetAt, courseAt } = arcadeOf(site);
    const seam = (pier: number, row: number) =>
        tier === 0 && row < OPEN_COURSES && pier % count ? bay / 4 : insetAt(pier);
    const isLast = (index + 1) % bays === 0;
    const courses = Array.from({ length: Math.ceil(tiers[tier] / wallOf(tier).course) }, (_, row) => [
        courseAt(index, tier, row, index % bays ? -bay / 2 : seam(index, row), bay / 2),
        ...(isLast ? [courseAt(index + 1, tier, row, -bay / 2, -seam(index + 1, row))] : []),
    ]).flat();
    for (const { lines } of courses) for (const [from, to] of lines) line(...from, ...to, "hair", 0, 0.25);
    washStones(
        site,
        courses.flatMap(({ stones }) => stones),
    );
}

function drawArch(site: Site, index: number, tier: number) {
    const { line, curve } = site;
    const { bay, wallOf, insetAt, openingAt, voussoirsAt } = arcadeOf(site);
    const { spring, outer } = wallOf(tier);
    const { center, arc, arch } = openingAt(index, tier);
    const voussoirs = voussoirsAt(index, tier);
    const cuts = voussoirs.slice(1).map(({ sides, isKey }, i) => (isKey ? sides[0] : voussoirs[i].sides[1]));
    for (const cut of cuts) if (cut.length) line(...cut[0], ...cut[1], "thin", 0, 0.15);
    const crown = voussoirs.findIndex(({ isKey }) => isKey) / voussoirs.length;
    const [leftMeeting, rightMeeting] = [index, index + 1].map(pier =>
        Math.acos(Math.min(1, (bay / 2 - insetAt(pier)) / outer)),
    );
    const cusp = spring - Math.sin(leftMeeting) * outer;
    const axis = center - bay / 2 + insetAt(index);
    if (spring - cusp > 2 && site.groundAt(axis) > spring) line(axis, cusp, axis, spring, "thin", 0, 0.15);
    curve(arch, "strong", 0.3);
    for (const [from, to] of [
        [leftMeeting, crown * Math.PI],
        [(1 - crown) * Math.PI, Math.PI - rightMeeting],
    ]) {
        const extrados = arc(outer, from, to, 6);
        if (extrados.length) curve(extrados, "main", 0.2);
    }
    const pieces = voussoirs.filter(({ sides: [from, to] }) => from.length && to.length);
    const piece = ({ sides: [from, to] }: (typeof voussoirs)[number]) => [...from, ...to.toReversed()];
    washStones(site, pieces.filter(({ isKey }) => !isKey).map(piece));
    for (const key of pieces.filter(({ isKey }) => isKey)) site.wash(outline(piece(key)), RUST, 0.4, "wash-fine");
}

function drawBay(site: Site, index: number, tier: number) {
    const { joints, unit: u, between, line, curve, wash } = site;
    const { bay, topOf, wallOf, openingAt, floorAt, wallEdge } = arcadeOf(site);
    const { center, left, right, spring, arch } = openingAt(index, tier);
    const [start, end, top] = [center - bay / 2, center + bay / 2, topOf(tier)];
    const along = (from: number, to: number) =>
        Array.from({ length: 9 }, (_, i): Point => {
            const x = from + ((to - from) * i) / 8;
            return [x, Math.max(top, floorAt(x, tier + 1))];
        });
    const cut = (x: number, side: number): Point[] =>
        tier === 0 && joints.slice(1, -1).some(joint => Math.abs(joint - x) < 1)
            ? Array.from({ length: 13 }, (_, i): Point => {
                  const y = top + (wallOf(tier).course * OPEN_COURSES * i) / 12;
                  return [x + side * Math.min(bay / 4, wallEdge(y, tier)), y];
              })
            : [[x, top]];
    const isOpen = arch.length > 0;
    const hole = isOpen ? outline([...arch, ...along(arch[0][0], arch.at(-1)![0]).toReversed()].toReversed()) : "";
    wash(
        outline([...cut(start, 1).toReversed(), ...cut(end, -1), ...along(start, end).toReversed()]) + hole,
        "#c69561",
        between(0.3, 0.4),
        "wash-fine",
    );
    drawWall(site, index, tier);
    if (!isOpen) return;

    drawArch(site, index, tier);
    const [leftFoot, rightFoot] = [floorAt(left, tier + 1), floorAt(right, tier + 1)];
    const depth = 6 * u;
    if (rightFoot > spring) line(right, rightFoot, right, spring, "main", 2, 0.4);
    const near = arch.filter(([x]) => x < center + bay * 0.12);
    if (leftFoot > spring && near.length > 1) {
        line(left, leftFoot, left, spring, "main", 2, 0.4);
        const inner = near.map(([x, y]): Point => [x + depth, y + depth * 0.4]);
        curve([[left + depth, leftFoot], ...inner], "hair", 0.3);
        wash(
            outline([[left, leftFoot], ...near, ...inner.toReversed(), [left + depth, leftFoot]]),
            RUST,
            0.5,
            "wash-fine",
        );
        for (let y = spring + wallOf(tier).course; y < leftFoot - 2; y += wallOf(tier).course) {
            line(left, y, left + depth, y - 2 * u, "hair", 0, 0.2);
        }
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
        if (tier === 0 && part === 0) drawAbutment(site, left - 24 * u, left + ABUTMENT * u);
        if (tier === 0 && part === 3) drawAbutment(site, right - ABUTMENT * u, right + 24 * u);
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
    const { banks, joints, deck, unit: u, people, random, line, fill, dot, group } = site;
    const { bay, courseAt } = arcadeOf(site);
    const rail = deck - 11 * u * people;
    group("joints", 4, 4.3);
    for (const x of joints.slice(1, -1)) {
        for (let row = OPEN_COURSES - 1; row >= 0; row--) {
            const { stones, lines } = courseAt(Math.round((x - banks[0]) / bay), 0, row, -bay / 4, bay / 4);
            for (const stone of stones) fill(outline(stone), CLOSING[Math.floor(random() * CLOSING.length)], 1);
            for (const [from, to] of lines) line(...from, ...to, "hair", 0, 0.25);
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
