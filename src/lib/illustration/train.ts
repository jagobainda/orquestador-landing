import type { Point } from "./compositions.ts";
import { INK, INK_2, PAPER, SIENNA, outline, path } from "./sheet.ts";
import type { Site } from "./site.ts";

const SCALE = 1.15;
const TENDER_END = 86;
const CAR = 36.5;
const DRIVERS = [30, 45.5];
const STEAM = [
    [40, 50, 5],
    [33, 48, 6],
    [26, 45.5, 6],
    [20, 42, 5],
    [15, 38, 3.6],
    [12.5, 35.5, 2.4],
];
const WINDOW = "#e3b77e";

export function drawTrain(site: Site) {
    const { train, deck, unit: u, people, line, fill, dot, mark, group } = site;
    const size = SCALE * u * people;
    const front = train.x + ((TENDER_END + train.cars * CAR) * size) / 2;
    const at = (back: number, up: number): Point => [front - back * size, deck - up * size];
    const solid = (points: Point[], color = INK, opacity = 0.95, edge = 0) =>
        fill(outline(points.map(([back, up]) => at(back, up))), color, opacity, edge);
    const box = (back: number, up: number, length: number, height: number, color = INK, opacity = 0.95, edge = 0) =>
        solid(
            [
                [back, up],
                [back, up + height],
                [back + length, up + height],
                [back + length, up],
            ],
            color,
            opacity,
            edge,
        );
    const wheel = (back: number, radius: number) => dot(...at(back, radius), radius * size, INK, 0.92);
    const stroke = (from: Point, to: Point, tone: "strong" | "main" | "thin") =>
        line(...at(...from), ...at(...to), tone, 0, 0.15);

    group("train", 4.02, 4.12);
    const plume = STEAM.map(([back, up, radius]) => {
        const [x, y] = at(back, up);
        return path`<circle cx="${x}" cy="${y}" r="${radius * size}"/>`;
    }).join("");
    mark(`<g data-steam opacity="0" fill="${PAPER}"><g stroke="${INK_2}" stroke-width="1.2">${plume}</g>${plume}</g>`);

    box(3, 8.5, 83, 2);
    box(1, 7, 2.5, 5, SIENNA, 1);
    solid([
        [4.5, 14],
        [5.5, 12],
        [52, 12],
        [52, 23.5],
        [5.5, 23.5],
        [4.5, 21.5],
    ]);
    box(7, 20.4, 42, 1.1, PAPER, 0.55);
    solid([
        [9.6, 23],
        [9.4, 31],
        [8, 33.5],
        [15.4, 33.5],
        [14, 31],
        [13.8, 23],
    ]);
    solid([
        [25, 23],
        [25, 26],
        [26.5, 28],
        [29, 28.7],
        [31.5, 28],
        [33, 26],
        [33, 23],
    ]);
    box(39, 23, 3, 3);
    box(50, 9, 14, 20);
    box(52.5, 19, 7, 7, WINDOW, 1);
    solid([
        [48, 29],
        [48, 30.3],
        [53, 31.8],
        [61, 31.8],
        [66.5, 30.3],
        [66.5, 29],
    ]);
    for (const back of [10, 18.5]) wheel(back, 3.4);
    for (const back of DRIVERS) {
        dot(...at(back, 7), 7 * size, PAPER, 1, 1.3);
        for (const [dx, dy] of [
            [0, 6],
            [6, 0],
        ]) {
            stroke([back - dx, 7 - dy], [back + dx, 7 + dy], "thin");
        }
        dot(...at(back, 7), 1.6 * size, INK, 0.9);
    }
    box(12.5, 6, 8.5, 4.5);
    stroke([21, 8], [DRIVERS[0], 4], "main");
    stroke([DRIVERS[0], 4], [DRIVERS[1], 4], "strong");

    box(67.5, 7, TENDER_END - 67.5, 12.5);
    solid([
        [68.5, 19],
        [71, 22],
        [75, 23.4],
        [80, 22.6],
        [85, 19],
    ]);
    for (const back of [72.5, 81.5]) wheel(back, 3.4);

    for (let i = 0; i < train.cars; i++) {
        const end = TENDER_END + i * CAR;
        const start = end + 2.5;
        const length = CAR - 2.5;
        stroke([end, 8.5], [start, 8.5], "main");
        box(start, 6.5, length, 16.5, PAPER, 0.96, 0.9);
        for (let pane = 0; pane < 4; pane++) box(start + 3 + pane * 7.5, 13.5, 5, 6, WINDOW, 0.9, 0.5);
        stroke([start, 10.5], [start + length, 10.5], "thin");
        solid([
            [start - 1, 23],
            [start + 1, 25.4],
            [start + length - 1, 25.4],
            [start + length + 1, 23],
        ]);
        for (const back of [start + 7, start + length - 7]) wheel(back, 3.4);
    }
}
