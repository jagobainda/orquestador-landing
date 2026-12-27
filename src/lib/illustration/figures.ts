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
} satisfies Record<string, Pose>;

export function drawPerson(
    site: Site,
    x: number,
    y: number,
    height: number,
    pose: keyof typeof POSES,
    color = INK,
    facing = 1,
) {
    const { between, limb, fill, dot } = site;
    const scale = height / 30;
    const { hip, neck, head, feet, knees, hands }: Pose = POSES[pose];
    const at = ([dx, dy]: Point): Point => [x + dx * scale * facing + between(-0.15, 0.15), y + dy * scale];
    for (const i of [0, 1]) {
        const foot = at(feet[i]);
        limb([at(hip), at(knees[i]), foot, [foot[0] + 1.6 * scale * facing, foot[1]]], color, 2.1 * scale);
        const elbow: Point = [(neck[0] + hands[i][0]) / 2 + 0.6, (neck[1] + hands[i][1]) / 2 + 1.6];
        limb([at([neck[0], neck[1] + 1]), at(elbow), at(hands[i])], color, 1.6 * scale);
    }
    const [leftShoulder, rightShoulder] = [at([neck[0] - 3, neck[1] + 0.4]), at([neck[0] + 2.8, neck[1]])];
    const [rightHip, leftHip] = [at([hip[0] + 2.4, hip[1] + 1.4]), at([hip[0] - 2.6, hip[1] + 1.6])];
    fill(
        path`M${leftShoulder[0]} ${leftShoulder[1]}L${rightShoulder[0]} ${rightShoulder[1]}L${rightHip[0]} ${rightHip[1]}L${leftHip[0]} ${leftHip[1]}Z`,
        color,
        0.88,
    );
    dot(x + head[0] * scale * facing, y + head[1] * scale, 2.7 * scale, color, 0.88);
}
