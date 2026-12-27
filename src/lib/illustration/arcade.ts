import type { Point } from "./compositions.ts";
import type { Site } from "./site.ts";

export const DECK = 6;
export const CORNICE = 4;
export const GAP = 26;
const NOTCH = [
    [0.25, 0, 0.1375],
    [0.1625, 0.1375, 0.275],
    [0.075, 0.275, 0.4125],
];
const PIER = 0.17;
const PART_ENDS = [3.9, 3.84, 3.94, 3.87];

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
    const openingAt = (index: number, tier: number) => {
        const center = banks[0] + (index + 0.5) * bay;
        const half = (bay * (1 - PIER)) / 2 - tier * 1.5 * u;
        const spring = topOf(tier) + (CORNICE + 7) * u + half;
        const arch = Array.from({ length: 13 }, (_, i): Point => {
            const angle = (i / 12) * Math.PI;
            return [center - Math.cos(angle) * half, spring - Math.sin(angle) * half];
        }).filter(([x, y]) => y < floorAt(x, tier + 1) - 2);
        return { center, left: center - half, right: center + half, spring, arch };
    };
    const notch = NOTCH.map(row => row.map(share => share * bay));
    return { bay, count, notch, topOf, floorAt, openingAt };
}
