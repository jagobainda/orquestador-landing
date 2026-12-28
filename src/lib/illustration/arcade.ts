import type { Point } from "./compositions.ts";
import type { Site } from "./site.ts";

export const DECK = 6;
export const CORNICE = 4;
export const GAP = 26;
export const ABUTMENT = 4;
const COURSES = 4;
const RING = 8;
const LOWER_RING = 6;
const PIER = 0.17;
const PART_ENDS = [3.98, 3.94, 4, 3.96];

export function buildTime(part: number, tier: number, { tiers }: Site) {
    const end = PART_ENDS[part];
    const step = (end - 3) / (tiers.length + 0.25);
    const start = 3 + (tiers.length - 1 - tier) * step;
    return { start, end: start + step * 1.25 };
}

export function arcadeOf({ banks, bays, joints, tiers, deck, unit: u, groundAt }: Site) {
    const count = bays * (joints.length - 1);
    const bay = (banks[1] - banks[0]) / count;
    const topOf = (tier: number) =>
        tier ? tiers.slice(0, tier).reduce((sum, height) => sum + height, deck) : deck + DECK * u;
    const floorAt = (x: number, tier: number) => (tier ? Math.min(topOf(tier), groundAt(x)) : deck);
    const wallOf = (tier: number) => {
        const half = (bay * (1 - PIER)) / 2 - tier * 1.5 * u;
        const spring = topOf(tier) + (CORNICE + 7) * u + half;
        const top = topOf(tier) + (tier ? CORNICE * u : 0);
        const outer = half + (tier ? LOWER_RING : RING) * u;
        return { half, spring, top, outer, course: (spring - top) / COURSES };
    };
    const insetAt = (pier: number) => (pier % count ? 0 : ABUTMENT * u);
    const openingAt = (index: number, tier: number) => {
        const { half, spring } = wallOf(tier);
        const center = banks[0] + (index + 0.5) * bay;
        const at = (radius: number, angle: number): Point => [
            center - Math.cos(angle) * radius,
            spring - Math.sin(angle) * radius,
        ];
        const isClear = ([x, y]: Point) => y < floorAt(x, tier + 1) - 1;
        const arc = (radius: number, from: number, to: number, points: number) => {
            const angles = Array.from({ length: 61 }, (_, i) => from + ((to - from) * i) / 60);
            const clear = angles.filter(angle => isClear(at(radius, angle)));
            if (clear.length < 10) return [];
            const [first, last] = [clear[0], clear.at(-1)!];
            return Array.from({ length: points }, (_, i) => at(radius, first + ((last - first) * i) / (points - 1)));
        };
        return {
            center,
            left: center - half,
            right: center + half,
            spring,
            at,
            isClear,
            arc,
            arch: arc(half, 0, Math.PI, 13),
        };
    };
    const wallEdge = (y: number, tier: number) => {
        const { half, spring, outer } = wallOf(tier);
        const rise = spring - y;
        if (rise < 0.01) return bay / 2 - half;
        return Math.max(0, bay / 2 - Math.sqrt(Math.max(0, outer ** 2 - rise ** 2)));
    };
    const voussoirsAt = (index: number, tier: number) => {
        const { half, top, spring, outer } = wallOf(tier);
        const { at, isClear } = openingAt(index, tier);
        const limits = [index, index + 1].map(pier => bay / 2 - insetAt(pier));
        const pieces = 2 * Math.floor(bay / (13 * u)) + 1;
        const cutAt = (i: number, isKey: boolean): Point[] => {
            const angle = (i / pieces) * Math.PI;
            const reach = isKey
                ? (spring - top) / Math.sin(angle)
                : Math.min(outer, limits[i > pieces / 2 ? 1 : 0] / Math.abs(Math.cos(angle)));
            const points = Array.from({ length: 13 }, (_, step) => at(half + ((reach - half) * step) / 12, angle));
            const clear = points.filter(isClear);
            return clear.length > 6 ? [clear[0], clear.at(-1)!] : [];
        };
        return Array.from({ length: pieces }, (_, i) => {
            const isKey = i === (pieces - 1) / 2;
            return { isKey, sides: [cutAt(i, isKey), cutAt(i + 1, isKey)] };
        });
    };
    const courseAt = (pier: number, tier: number, row: number, low: number, high: number) => {
        const axis = banks[0] + pier * bay;
        const { top, course } = wallOf(tier);
        const [leftOpen, rightOpen] = [pier - 1, pier].map(
            index => index >= 0 && index < count && openingAt(index, tier).arch.length > 0,
        );
        const clamp = (offset: number, y: number) => {
            const edge = wallEdge(y, tier);
            const [left, right] = [leftOpen ? edge : bay / 2, rightOpen ? edge : bay / 2];
            return Math.max(-left, Math.min(right, Math.max(low, Math.min(high, offset))));
        };
        const floor = (x: number) => floorAt(x, tier + 1);
        const levels = Array.from({ length: 9 }, (_, i) => top + (row + (i + 0.1) / 8.2) * course);
        const offsets = Array.from({ length: 9 }, (_, i) => ((i - 4 + (row % 2) / 2) * bay) / 4).filter(
            offset => offset >= low && offset <= high && Math.abs(offset) < bay / 2 - 1,
        );
        const joints = offsets.map(offset =>
            levels
                .filter(y => clamp(offset, y) === offset && y < floor(axis + offset) - 1)
                .map((y): Point => [axis + offset, y]),
        );
        const bottom = top + (row + 1) * course;
        const [left, right] = [clamp(low, bottom), clamp(high, bottom)];
        const bed = Array.from({ length: 17 }, (_, i): Point => [axis + left + ((right - left) * i) / 16, bottom]);
        const beds = right - left > 2 * u ? [bed.filter(([x]) => bottom < floor(x) - 2 * u)] : [];
        const bounds = [low, ...offsets, high];
        const stones = bounds
            .slice(1)
            .map((to, i) => levels.map(y => [clamp(bounds[i], y), clamp(to, y)]))
            .filter(widths => widths.some(([from, to]) => to - from > 1))
            .map(widths => {
                const side = (end: number) =>
                    levels.map((y, i): Point => {
                        const x = axis + widths[i][end];
                        return [x, Math.max(top, Math.min(y, floor(x)))];
                    });
                return [...side(0), ...side(1).toReversed()];
            })
            .filter(stone => stone.some(([x, y]) => y < floor(x)));
        return {
            lines: [...beds, ...joints].filter(points => points.length > 2).map(points => [points[0], points.at(-1)!]),
            stones,
        };
    };
    return { bay, count, topOf, floorAt, wallOf, insetAt, openingAt, wallEdge, voussoirsAt, courseAt };
}
