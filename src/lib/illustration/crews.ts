import { arcadeOf, buildTime } from "./arcade.ts";
import type { Point } from "./compositions.ts";
import { drawPerson, type PoseName } from "./figures.ts";
import { INK, path } from "./sheet.ts";
import type { Site } from "./site.ts";
import { works } from "./works.ts";

const TIMBER = "#d9b892";
const STONE = "#e8dccb";
const LIFT = 34;
const TOWER_POSES: PoseName[] = ["reach", "hammer", "lean", "crouch"];

export const personHeight = ({ unit, people }: Site) => 30 * unit * people;

function createCrew(site: Site) {
    const { banks, deck, unit, people, line, curve, fill, dot } = site;
    const { bay, floorAt, openingAt } = arcadeOf(site);
    const size = unit * people;
    const height = personHeight(site) * 0.98;
    const at = (position: number) => banks[0] + position * bay;

    const person = (x: number, y: number, pose: PoseName, facing = 1) =>
        drawPerson(site, x, y, height, pose, INK, facing);
    const worker = (x: number, tier: number, pose: PoseName, facing = 1) => person(x, floorAt(x, tier), pose, facing);

    const block = (x: number, y: number, width = 11, tall = 8) =>
        fill(
            path`M${x - (width * size) / 2} ${y - tall * size}h${width * size}v${tall * size}h${-width * size}Z`,
            STONE,
            1,
            0.8,
        );
    const plank = (from: Point, to: Point, thickness = 2.8) =>
        fill(
            path`M${from[0]} ${from[1]}L${to[0]} ${to[1]}v${thickness * size}L${from[0]} ${from[1] + thickness * size}Z`,
            TIMBER,
            1,
            0.8,
        );

    const tasks = {
        mason(position: number, tier: number, facing = 1) {
            const x = at(position);
            const stone = x + 13 * size * facing;
            const y = floorAt(stone, tier);
            block(stone, y, 13);
            block(stone + size, y - 8 * size, 10, 6);
            worker(x, tier, "hammer", facing);
        },
        dress(position: number, tier: number, facing = 1) {
            const x = at(position);
            block(x + 12 * size * facing, floorAt(x, tier), 13, 7);
            worker(x, tier, "crouch", facing);
        },
        set(position: number, tier: number) {
            const x = at(position);
            const y = floorAt(x, tier);
            block(x, y, 22, 8);
            block(x, y - 9.5 * size, 17, 9);
            worker(x - 19 * size, tier, "lean");
            worker(x + 19 * size, tier, "reach", -1);
        },
        saw(position: number, tier: number) {
            const x = at(position);
            const y = floorAt(x, tier);
            for (const foot of [x - 12 * size, x + 12 * size]) {
                line(foot - 4 * size, y, foot + 3 * size, y - 13 * size, "main", 0, 0.1);
                line(foot + 4 * size, y, foot - 3 * size, y - 13 * size, "main", 0, 0.1);
            }
            plank([x - 26 * size, y - 14 * size], [x + 22 * size, y - 14 * size], 3);
            worker(x - 33 * size, tier, "lean");
            worker(x + 30 * size, tier, "lean", -1);
        },
        beam(position: number, tier: number, facing = 1) {
            const x = at(position);
            const [left, right] = [x - 19 * size, x + 19 * size];
            const [from, to] = [floorAt(left, tier) - 22.4 * size, floorAt(right, tier) - 22.4 * size];
            const slope = (to - from) / (right - left);
            plank([left - 17 * size, from - slope * 17 * size], [right + 19 * size, to + slope * 19 * size]);
            worker(left, tier, "carry", facing);
            worker(right, tier, "carry", facing);
        },
        prop(position: number, tier: number, facing = 1) {
            const x = at(position);
            const foot = floorAt(x, tier);
            const wall = x + 27 * size * facing;
            plank([x + 4 * size * facing, foot - 3 * size], [wall, foot - 58 * size], 3);
            worker(x - 6 * size * facing, tier, "push", facing);
            worker(x + 22 * size * facing, tier, "haul", -facing);
        },
        barrow(position: number, tier: number, facing = 1) {
            const x = at(position);
            const wheel = x + 23 * size * facing;
            const y = floorAt(wheel, tier);
            const corners = [
                [12, 11],
                [27, 11],
                [24, 4],
                [15, 4],
            ].map(([dx, up]) => path`${x + dx * size * facing} ${y - up * size}`);
            fill(`M${corners.join("L")}Z`, TIMBER, 1, 0.8);
            dot(wheel, y - 2.6 * size, 2.6 * size, INK, 0.9);
            line(x + 9 * size * facing, y - 10.6 * size, x + 15 * size * facing, y - 6 * size, "main", 0, 0.1);
            worker(x, tier, "push", facing);
        },
        ladder(position: number, tier: number) {
            const x = at(position);
            const [top, foot] = [floorAt(x, tier - 1) - 6 * size, floorAt(x, tier)];
            for (const side of [-3.4, 3.4]) line(x + side * size, foot, x + side * size, top, "main", 1, 0.2);
            for (let y = foot - 5 * size; y > top; y -= 5 * size) {
                line(x - 3.4 * size, y, x + 3.4 * size, y, "hair", 0, 0.1);
            }
            person(x - 3 * size, foot - 5 * size * Math.round((foot - top) / (10 * size)), "climb");
        },
        tower(position: number, tier: number, facing = 1, lifts = 3) {
            const { left, right } = openingAt(Math.floor(position), tier - 1);
            const wall = facing < 0 ? left : right;
            const [near, far] = [wall - 4 * size * facing, wall - 33 * size * facing];
            const [nearFoot, farFoot] = [floorAt(near, tier), floorAt(far, tier)];
            const foot = Math.min(nearFoot, farFoot);
            const top = foot - (LIFT * lifts + 20) * size;
            line(near, nearFoot, near, top + 8 * size, "main", 1, 0.3);
            line(far, farFoot, far, top, "main", 1, 0.3);
            for (let i = 1; i <= lifts; i++) {
                const y = foot - LIFT * size * i;
                line(near, y + LIFT * size, far, y, "thin", 1, 0.3);
                line(far, y + LIFT * size, near, y, "hair", 1, 0.3);
                plank([Math.min(near, far) - 5 * size, y], [Math.max(near, far) + 4 * size, y], 2.4);
                block(near - 3 * size * facing, y, 9, 6 + (i % 2) * 5);
                person(
                    near - 17 * size * facing,
                    y,
                    TOWER_POSES[(i + Math.floor(position)) % TOWER_POSES.length],
                    facing,
                );
            }
        },
        stage(position: number, tier: number, facing = 1, rise = 40) {
            const { left, right } = openingAt(Math.floor(position), tier - 1);
            const [near, far] = [left + 5 * size, right - 5 * size];
            const [nearFoot, farFoot] = [floorAt(near, tier), floorAt(far, tier)];
            const y = Math.min(nearFoot, farFoot) - rise * size;
            const center = (near + far) / 2;
            for (const [x, foot] of [
                [near, nearFoot],
                [center, floorAt(center, tier)],
                [far, farFoot],
            ]) {
                line(x, foot, x, y, "main", 1, 0.3);
            }
            line(near, nearFoot, center, y, "thin", 1, 0.3);
            line(far, farFoot, center, y, "thin", 1, 0.3);
            plank([near - 4 * size, y], [far + 4 * size, y], 3);
            const x = center + 9 * size * facing;
            block(x, y, 20, 8);
            block(x + 2 * size, y - 8 * size, 13, 7);
            person(x - 20 * size * facing, y, "hammer", facing);
            person(x + 21 * size * facing, y, "lean", -facing);
        },
        centring(position: number, tier: number) {
            const { center, left, right, spring } = openingAt(Math.floor(position), tier - 1);
            const radius = (right - left) / 2 - 3 * unit;
            const rib = Array.from({ length: 11 }, (_, i): Point => {
                const angle = (i / 10) * Math.PI;
                return [center - Math.cos(angle) * radius, spring - Math.sin(angle) * radius];
            });
            const platform = spring + 38 * size;
            curve(rib, "main", 0.3);
            plank([center - radius, spring], [center + radius, spring], 3);
            for (const i of [2, 4, 6, 8]) line(center, spring, ...rib[i], "thin", 0, 0.3);
            for (const x of [center - radius + 3 * size, center + radius - 3 * size]) {
                line(x, floorAt(x, tier), x, spring, "main", 1, 0.3);
                line(x, platform + 24 * size, x + Math.sign(center - x) * 16 * size, platform, "thin", 1, 0.3);
            }
            plank([center - radius, platform], [center + radius, platform], 2.4);
            person(center - 13 * size, platform, "hammer", -1);
            person(center + 12 * size, platform, "reach");
        },
        crane(position: number, _: number, facing = 1, rise = 46, drop = 70) {
            const x = at(position);
            const mast = deck - rise * size;
            const tip = x + 34 * size * facing;
            const top = mast - 14 * size;
            const load = deck + drop * size;
            line(x, deck, x, mast, "strong", 2, 0.2);
            line(x - 17 * size * facing, deck, x, mast, "main", 1, 0.2);
            line(x, deck - 8 * size, tip, top, "strong", 2, 0.2);
            line(x, mast, tip, top, "thin", 0, 0.2);
            line(tip, top, tip, load - 17 * size, "thin", 0, 0.2);
            line(tip, load - 17 * size, tip - 7 * size, load - 8 * size, "hair", 0, 0.1);
            line(tip, load - 17 * size, tip + 7 * size, load - 8 * size, "hair", 0, 0.1);
            block(tip, load, 17, 9);
            const hauler = x - 25 * size * facing;
            line(hauler + 5 * size * facing, deck - 23 * size, x, mast, "hair", 0, 0.2);
            worker(hauler, 0, "haul", facing);
        },
        guide(position: number, tier: number, facing = 1) {
            worker(at(position), tier, "haul", facing);
        },
    };
    return tasks;
}

export type Tasks = ReturnType<typeof createCrew>;

export function drawCrews(site: Site) {
    const { bays, tiers, group } = site;
    const crew = createCrew(site);
    const plan = works[site.name];
    for (const part of [0, 1, 2, 3]) {
        for (let tier = tiers.length; tier >= 0; tier--) {
            const { start } = tier ? buildTime(part, tier - 1, site) : { start: 3.76 };
            group(`crew${part}tier${tier}`, start + 0.04, start + 0.24);
            for (const [task, position, floor, ...options] of plan) {
                if (floor === tier && Math.floor(position / bays) === part) crew[task](position, tier, ...options);
            }
        }
    }
}
