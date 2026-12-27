import type { Composition, Point } from "./compositions.ts";
import { createSheet } from "./sheet.ts";

function smoothProfile(points: Point[]) {
    const steps = points.slice(1).map(([x, y], i) => {
        const width = x - points[i][0];
        return { width, slope: (y - points[i][1]) / width };
    });
    const tangents = points.map((_, i) => {
        if (i === 0) return steps[0].slope;
        if (i === steps.length) return steps[i - 1].slope;
        const before = steps[i - 1].slope;
        const after = steps[i].slope;
        return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
    });
    return (x: number) => {
        const found = steps.findIndex((_, i) => x <= points[i + 1][0]);
        const i = found < 0 ? steps.length - 1 : found;
        const { width } = steps[i];
        const t = (x - points[i][0]) / width;
        const t2 = t * t;
        const t3 = t2 * t;
        return (
            points[i][1] * (2 * t3 - 3 * t2 + 1) +
            width * tangents[i] * (t3 - 2 * t2 + t) +
            points[i + 1][1] * (3 * t2 - 2 * t3) +
            width * tangents[i + 1] * (t3 - t2)
        );
    };
}

export function createSite(composition: Composition) {
    return { ...composition, ...createSheet(composition.seed), groundAt: smoothProfile(composition.ground) };
}

export type Site = ReturnType<typeof createSite>;
