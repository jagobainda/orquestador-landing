import type { Point } from "./compositions.ts";

export const PAPER = "#f7f5f0";
export const INK = "#2e2b27";
export const INK_2 = "#5a544b";
export const INK_3 = "#8a8378";
export const SIENNA = "#a8683f";

type Tone = "strong" | "main" | "thin" | "hair" | "guide" | "sienna";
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
    sienna: [
        { color: SIENNA, width: 1.1, opacity: 0.95 },
        { color: SIENNA, width: 0.7, opacity: 0.5 },
    ],
};

export const fixed = (value: number) => value.toFixed(1);

function seededRandom(seed: number) {
    let state = seed;
    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
        return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
}

function smooth(points: Point[]) {
    let d = `M${points[0].map(fixed).join(" ")}`;
    if (points.length === 2) return `${d}L${points[1].map(fixed).join(" ")}`;
    for (let i = 1; i < points.length - 1; i++) {
        const [x, y] = points[i];
        const [nextX, nextY] = points[i + 1];
        const end: Point = i === points.length - 2 ? [nextX, nextY] : [(x + nextX) / 2, (y + nextY) / 2];
        d += `Q${[x, y, ...end].map(fixed).join(" ")}`;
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

    const limb = (points: Point[], color: string, width: number) =>
        current.fills.push(
            `<path d="M${points.map(point => point.map(fixed).join(" ")).join("L")}" stroke="${color}" stroke-width="${width.toFixed(2)}" stroke-linejoin="round" opacity=".88"/>`,
        );

    const wash = (d: string, color: string, opacity: number, filter: Wash = "wash") =>
        current.washes.push(`<path d="${d}" fill="${color}" opacity="${opacity}" filter="url(#${filter})"/>`);

    return { random, between, groups, group, tick, curve, line, fill, dot, limb, wash };
}

export const path = (strings: TemplateStringsArray, ...values: number[]) =>
    String.raw({ raw: strings }, ...values.map(fixed));
