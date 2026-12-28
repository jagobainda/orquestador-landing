import type { Point } from "./compositions.ts";

export const PAPER = "#f7f5f0";
export const INK = "#2e2b27";
export const INK_2 = "#5a544b";
const INK_3 = "#8a8378";
export const SIENNA = "#a8683f";
export const RUST = "#8e5530";

type Tone = "strong" | "main" | "thin" | "hair" | "guide" | "rust";
type Wash = "wash" | "wash-fine" | "wash-far";
type Pass = { color: string; width: number; opacity: number };
type Stroke = { pass: Pass; d: string; length: number };

export interface Group {
    name: string;
    start: number;
    end: number;
    batches: number;
    strokes: Stroke[];
    fills: string[];
    washes: string[];
}

const TONES: Record<Tone, Pass[]> = {
    strong: [
        { color: INK, width: 1.35, opacity: 0.85 },
        { color: INK, width: 0.8, opacity: 0.5 },
    ],
    main: [
        { color: INK, width: 0.95, opacity: 0.82 },
        { color: INK, width: 0.65, opacity: 0.45 },
    ],
    thin: [
        { color: INK, width: 0.6, opacity: 0.7 },
        { color: INK, width: 0.5, opacity: 0.32 },
    ],
    hair: [{ color: INK_2, width: 0.5, opacity: 0.55 }],
    guide: [{ color: INK_3, width: 0.7, opacity: 0.75 }],
    rust: [
        { color: RUST, width: 1.7, opacity: 0.95 },
        { color: RUST, width: 0.8, opacity: 0.5 },
    ],
};

const fixed = (value: number) => value.toFixed(1);

function seededRandom(seed: number) {
    let state = seed;
    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
        return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
}

const joined = (values: number[]) =>
    values
        .map(value => String(value / 10))
        .join(" ")
        .replaceAll(" -", "-");

function smooth(points: Point[]) {
    const rounded = points.map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)]);
    let [lastX, lastY] = rounded[0];
    let d = `M${joined([lastX, lastY])}`;
    if (points.length === 2) return `${d}l${joined([rounded[1][0] - lastX, rounded[1][1] - lastY])}`;
    for (let i = 1; i < rounded.length - 1; i++) {
        const [x, y] = rounded[i];
        const [nextX, nextY] = rounded[i + 1];
        const isLast = i === rounded.length - 2;
        const endX = isLast ? nextX : Math.round((x + nextX) / 2);
        const endY = isLast ? nextY : Math.round((y + nextY) / 2);
        d += `q${joined([x - lastX, y - lastY, endX - lastX, endY - lastY])}`;
        [lastX, lastY] = [endX, endY];
    }
    return d;
}

function lengthOf(points: Point[]) {
    return points.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - points[i][0], y - points[i][1]), 0);
}

export function createSheet(seed: number) {
    const random = seededRandom(seed);
    const between = (low: number, high: number) => low + (high - low) * random();
    const groups: Group[] = [];
    let current: Group;

    const group = (name: string, start: number, end: number, batches = 1) => {
        current = { name, start, end, batches, strokes: [], fills: [], washes: [] };
        groups.push(current);
    };

    const stroke = (points: Point[], pass: Pass) =>
        current.strokes.push({ pass, d: smooth(points), length: lengthOf(points) + 4 });

    const tick = (x: number, y: number, dx: number, dy: number, tone: Tone) =>
        current.strokes.push({
            pass: TONES[tone][0],
            d: `M${fixed(x)} ${fixed(y)}l${fixed(dx)} ${fixed(dy)}`,
            length: 10,
        });

    const curve = (points: Point[], tone: Tone = "main", jitter = 0.5) => {
        for (const pass of TONES[tone]) {
            stroke(
                points.map(([x, y]): Point => [x + between(-jitter, jitter), y + between(-jitter, jitter)]),
                pass,
            );
        }
    };

    const line = (x1: number, y1: number, x2: number, y2: number, tone: Tone = "main", overshoot = 4, jitter = 0.6) => {
        const length = Math.hypot(x2 - x1, y2 - y1) || 1;
        const ux = (x2 - x1) / length;
        const uy = (y2 - y1) / length;
        for (const pass of TONES[tone]) {
            const before = between(-overshoot * 0.2, overshoot);
            const after = between(-overshoot * 0.2, overshoot);
            const steps = Math.max(2, Math.round(length / 55));
            const points: Point[] = [];
            for (let i = 0; i <= steps; i++) {
                const along = -before + ((length + before + after) * i) / steps;
                const offset = between(-jitter, jitter);
                points.push([x1 + ux * along - uy * offset, y1 + uy * along + ux * offset]);
            }
            stroke(points, pass);
        }
    };

    const fill = (d: string, color = INK, opacity = 0.85, outline = 0) =>
        current.fills.push(
            `<path d="${d}" fill="${color}" opacity="${opacity}"${outline ? ` stroke="${INK}" stroke-width="${outline}"` : ""}/>`,
        );

    const dot = (x: number, y: number, radius: number, color = INK, opacity = 0.85, outline = 0) => {
        const r = fixed(radius);
        const across = fixed(radius * 2);
        fill(
            `M${fixed(x - radius)} ${fixed(y)}a${r} ${r} 0 1 0 ${across} 0a${r} ${r} 0 1 0 -${across} 0`,
            color,
            opacity,
            outline,
        );
    };

    const mark = (markup: string) => current.fills.push(markup);

    const wash = (d: string, color: string, opacity: number, filter: Wash = "wash") =>
        current.washes.push(`<path d="${d}" fill="${color}" opacity="${opacity}" filter="url(#${filter})"/>`);

    return { random, between, groups, group, tick, curve, line, fill, dot, mark, wash };
}

export const path = (strings: TemplateStringsArray, ...values: number[]) =>
    String.raw({ raw: strings }, ...values.map(fixed));

export const outline = (points: Point[]) => `M${points.map(([x, y]) => path`${x} ${y}`).join("L")}Z`;
