import type { Point } from "./compositions.ts";
import { INK, path } from "./sheet.ts";
import type { Site } from "./site.ts";

interface Pose {
    hip: Point;
    neck: Point;
    head: Point;
    feet: Point[];
    knees: Point[];
    hands: Point[];
}

const POSES = {
    carry: {
        hip: [0, -13],
        neck: [0.8, -21.8],
        head: [2.4, -26.6],
        feet: [
            [-4.6, 0],
            [4, 0],
        ],
        knees: [
            [-1.8, -6.2],
            [2.8, -6.6],
        ],
        hands: [
            [6.4, -20.2],
            [4.4, -13],
        ],
    },
    reach: {
        hip: [-0.6, -13],
        neck: [1.6, -21.6],
        head: [3, -25.8],
        feet: [
            [-3.4, 0],
            [2.4, 0],
        ],
        knees: [
            [-2.2, -6.4],
            [2, -6.8],
        ],
        hands: [
            [9, -18],
            [9.6, -15.5],
        ],
    },
    lean: {
        hip: [-1.6, -13.2],
        neck: [4, -20.4],
        head: [6.8, -23.6],
        feet: [
            [-3.8, 0],
            [1.2, 0],
        ],
        knees: [
            [-3, -6.4],
            [0.8, -6.6],
        ],
        hands: [
            [9.6, -14.6],
            [11.4, -14.8],
        ],
    },
    crouch: {
        hip: [-2.6, -6.4],
        neck: [2.6, -13.8],
        head: [5.2, -16.8],
        feet: [
            [-3.6, 0],
            [3, 0],
        ],
        knees: [
            [1.2, -2],
            [4.2, -7],
        ],
        hands: [
            [8.4, -4],
            [9.4, -6.4],
        ],
    },
    haul: {
        hip: [-1.4, -12.6],
        neck: [-2.4, -21.4],
        head: [-2, -25.8],
        feet: [
            [-5.2, 0],
            [3.8, 0],
        ],
        knees: [
            [-2.6, -6],
            [2.4, -6.6],
        ],
        hands: [
            [4.6, -25.5],
            [4.8, -20],
        ],
    },
    push: {
        hip: [-3, -12.8],
        neck: [1.6, -20.8],
        head: [4, -24.8],
        feet: [
            [-8, 0],
            [0.6, 0],
        ],
        knees: [
            [-4.6, -6.4],
            [0.8, -6.8],
        ],
        hands: [
            [9, -10.6],
            [9.8, -11.4],
        ],
    },
    hammer: {
        hip: [-0.8, -12.8],
        neck: [1.2, -21.4],
        head: [3, -25.6],
        feet: [
            [-4.4, 0],
            [3.6, 0],
        ],
        knees: [
            [-2.4, -6.4],
            [2.8, -6.6],
        ],
        hands: [
            [6.4, -29],
            [8, -13.4],
        ],
    },
    climb: {
        hip: [-1.6, -13.6],
        neck: [0.4, -22.4],
        head: [1.6, -27],
        feet: [
            [2.4, 0],
            [2.8, -5],
        ],
        knees: [
            [-0.2, -6.6],
            [3.4, -11],
        ],
        hands: [
            [5, -28],
            [5, -22],
        ],
    },
} satisfies Record<string, Pose>;

export type PoseName = keyof typeof POSES;

const figureId = (name: string, pose: PoseName) => `${name}-${pose}`;

function figureMarkup({ hip, neck, head, feet, knees, hands }: Pose) {
    const legs = feet.map(([x, y], i) => [hip, knees[i], [x, y], [x + 1.6, y]]);
    const arms = hands.map(([x, y]) => [
        [neck[0], neck[1] + 1],
        [(neck[0] + x) / 2 + 0.6, (neck[1] + y) / 2 + 1.6],
        [x, y],
    ]);
    const limbs = (lines: number[][][], width: number) =>
        `<path d="${lines.map(points => `M${points.map(([x, y]) => path`${x} ${y}`).join("L")}`).join("")}" fill="none" stroke-width="${width}"/>`;
    const torso = path`M${neck[0] - 3} ${neck[1] + 0.4}L${neck[0] + 2.8} ${neck[1]}L${hip[0] + 2.4} ${hip[1] + 1.4}L${hip[0] - 2.6} ${hip[1] + 1.6}Z`;
    return `${limbs(legs, 2.1)}${limbs(arms, 1.6)}<path d="${torso}" stroke="none"/><circle cx="${head[0]}" cy="${head[1]}" r="2.7" stroke="none"/>`;
}

export const figureDefinitions = (name: string) =>
    `<defs>${Object.entries(POSES)
        .map(
            ([pose, points]) =>
                `<g id="${figureId(name, pose as PoseName)}" fill="currentColor" stroke="currentColor" stroke-linejoin="round" opacity=".9">${figureMarkup(points)}</g>`,
        )
        .join("")}</defs>`;

export function drawPerson(site: Site, x: number, y: number, height: number, pose: PoseName, color = INK, facing = 1) {
    const scale = height / 30;
    site.mark(
        `<use href="#${figureId(site.name, pose)}" color="${color}" transform="${path`translate(${x} ${y})`}scale(${(scale * facing).toFixed(3)} ${scale.toFixed(3)})"/>`,
    );
}
