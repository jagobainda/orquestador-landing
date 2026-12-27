import type { Point } from "./compositions.ts";
import { path, RUST } from "./sheet.ts";
import type { Site } from "./site.ts";

function drawPine(site: Site, x: number, base: number, height: number, near: boolean) {
    const { between, random, line, tick, wash, unit } = site;
    const tone = near ? "thin" : "hair";
    line(x, base, x + between(-2, 2), base - height, near ? "main" : "hair", 0, 0.8);
    const rows = Math.round(height / (6 * Math.max(unit, 0.7)));
    let foliage = "";
    for (let row = Math.ceil(rows * 0.32); row < rows; row++) {
        const t = row / rows;
        const y = base - height * t;
        for (const side of [-1, 1]) {
            if (random() < 0.28) continue;
            const reach = height * 0.17 * (1 - ((t - 0.32) / 0.68) * 0.8) * between(0.4, 1.1) + 3;
            line(x, y, x + side * reach, y + reach * between(-0.05, 0.22), "hair", 0, 0.3);
            const needles = Math.round((reach * 0.55 + 3) * (near ? 1.3 : 0.7));
            for (let i = 0; i < needles; i++) {
                const needleX = x + side * reach * between(0.1, 1.1);
                const needleY = y + between(-3.5, 4);
                tick(needleX, needleY, between(2.5, 6) * side, between(0.3, 2.4), tone);
            }
            foliage += path`M${x} ${y - 3}l${side * reach} 1l0 7l${-side * reach} 1z`;
        }
    }
    if (foliage) wash(foliage, "#8f9580", near ? 0.4 : 0.22);
}

function drawFarForest(site: Site) {
    const { width, bleed, deck, unit: u, banks, between, wash, group } = site;
    const left = -bleed;
    const right = width + bleed;
    group("far", -1, -0.5);
    const hills = [
        { phase: 0, height: 150, base: 20, color: "#9ea7ab", opacity: 0.34 },
        { phase: 2, height: 105, base: 30, color: "#8f9580", opacity: 0.22 },
    ];
    hills.forEach(({ phase, height, base, color, opacity }, i) => {
        let d = path`M${left} ${deck + 90 * u}`;
        for (let x = left; x <= right; x += 24) {
            const t = (x - left) / (right - left);
            const swell = 0.42 + 0.3 * Math.sin(t * 9 + phase) + 0.22 * Math.sin(t * 21 + i * 2);
            d += path`L${x} ${deck + base * u - height * u * swell * (0.55 + 0.6 * t)}`;
        }
        wash(d + path`L${right} ${deck + 90 * u}Z`, color, opacity, "wash-far");
    });
    const center = (banks[0] + banks[1]) / 2;
    const half = (banks[1] - banks[0]) / 2;
    const pines = Math.round((width + bleed) / (30 * u));
    for (let i = 0; i < pines; i++) {
        const x = between(left, right);
        const dip = Math.max(0, 1 - ((x - center) / half) ** 2);
        const ridge = deck + 16 * u + 74 * u * dip + Math.sin(x / 47) * 5 * u;
        drawPine(site, x, ridge + between(-3, 12) * u, between(80, 185) * u, false);
    }
}

function drawRock(site: Site, x: number, width: number) {
    const { groundAt, line, fill } = site;
    const at = (t: number, up: number): Point => [x + width * t, groundAt(x + width * t) + 2 - width * 0.42 * up];
    const outline = [at(-0.5, 0), at(-0.34, 0.62), at(-0.02, 1), at(0.3, 0.7), at(0.5, 0)];
    fill(`M${outline.map(([px, py]) => path`${px} ${py}`).join("L")}Z`, "#efebe2", 1);
    for (let i = 0; i < 4; i++) line(...outline[i], ...outline[i + 1], "main", 2, 0.6);
    line(...outline[2], ...at(0.06, 0.1), "thin", 0, 0.5);
    for (let i = 0; i < 6; i++)
        line(...at(0.08 + i * 0.06, 0.82 - i * 0.1), ...at(0.13 + i * 0.05, 0.08), "hair", 0, 0.3);
}

function drawGround(site: Site) {
    const { width, bleed, unit: u, water, groundAt, between, tick, line, curve, wash, group } = site;
    const left = -bleed;
    const right = width + bleed;
    const [waterStart, waterEnd] = water;
    const waterCenter = (waterStart + waterEnd) / 2;
    const waterLevel = groundAt(waterCenter);

    const layer = (inset: number, depth: (x: number) => number) => {
        const top: string[] = [];
        const bottom: string[] = [];
        for (let x = left; x <= right; x += 8) {
            top.push(path`${x} ${groundAt(x) + inset}`);
            bottom.unshift(path`${x} ${groundAt(x) + depth(x) * u}`);
        }
        return `M${[...top, ...bottom].join("L")}Z`;
    };

    group("terrain", 0, 0.9);
    wash(
        layer(0, x => 74 + Math.sin(x / 53) * 22 + Math.sin(x / 17) * 9),
        "#c69561",
        0.3,
    );
    wash(
        layer(2, x => 20 + Math.sin(x / 31) * 8),
        RUST,
        0.42,
    );
    group("ground", 0, 0.9, 8);
    for (let x = left; x < right; x += 90) {
        const points: Point[] = [];
        for (let px = x - 3; px <= x + 96; px += 11) points.push([px, groundAt(px)]);
        curve(points, "main", 0.7);
    }
    group("strata", 0, 0.9);
    for (let x = left; x < right; x += between(2, 5)) {
        if (x > waterStart && x < waterEnd) continue;
        tick(x, groundAt(x) + 1, between(-2, 2), -between(2, 8) * u, "hair");
    }
    for (let i = 0; i < 130; i++) {
        const x = between(left, right);
        if (x > waterStart - 10 && x < waterEnd + 10) continue;
        const y = groundAt(x) + between(10, 105) * u;
        const length = between(14, 46) * u;
        const slope = (groundAt(x + 6) - groundAt(x - 6)) / 12;
        line(x, y, x + length, y + slope * length, "hair", 0, 0.4);
    }
    for (let i = 0; i < 62; i++) {
        const x = between(waterStart - 6 * u, waterEnd - 44 * u);
        const y = waterLevel - between(0, 20) * u;
        line(x, y, x + between(14, 60) * u, y + between(-0.6, 0.6), "hair", 0, 0.5);
    }
    wash(
        path`M${waterStart} ${waterLevel - 18 * u}H${waterEnd}L${waterEnd + 30} ${waterLevel + 14 * u}H${waterStart - 30}Z`,
        "#9ea7ab",
        0.5,
    );
}

export function drawLandscape(site: Site) {
    drawFarForest(site);
    drawGround(site);
    site.group("rocks", 0.4, 0.9);
    for (const [x, width] of site.rocks) drawRock(site, x, width);
    site.group("pines", 0, 0.9);
    for (const [x, height] of site.pines) drawPine(site, x, site.groundAt(x) + 2, height, true);
}
