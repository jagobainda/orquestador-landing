export type Point = [number, number];
type Leader = { from: Point; to: Point; start: number };

export interface Composition {
    media: string;
    width: number;
    height: number;
    sky: number;
    bleed: number;
    margin: number;
    seed: number;
    unit: number;
    people: number;
    deck: number;
    banks: Point;
    bays: number;
    tiers: number[];
    dimension: number;
    ground: Point[];
    water: Point;
    rocks: Point[];
    pines: Point[];
    table: number;
    train: { x: number; cars: number };
    reviews: number[];
    leaders: Leader[];
}

export const compositions = {
    wide: {
        media: "(orientation: landscape) and (width > 1000px)",
        width: 1580,
        height: 638,
        sky: 116,
        bleed: 340,
        margin: 230,
        seed: 21,
        unit: 1,
        people: 0.7,
        deck: 236,
        banks: [150, 1430],
        bays: 4,
        tiers: [172, 230],
        dimension: 74,
        ground: [
            [-404, 248],
            [-114, 234],
            [66, 236],
            [132, 238],
            [187, 330],
            [261, 440],
            [377, 528],
            [540, 588],
            [702, 610],
            [818, 614],
            [957, 612],
            [1084, 594],
            [1224, 530],
            [1335, 428],
            [1402, 318],
            [1450, 237],
            [1602, 235],
            [1912, 222],
        ],
        water: [798, 862],
        rocks: [
            [326, 40],
            [502, 58],
            [1152, 62],
            [1282, 38],
        ],
        pines: [
            [-304, 170],
            [-224, 200],
            [-144, 150],
            [-74, 178],
            [1582, 168],
            [1640, 204],
            [1662, 170],
            [1742, 190],
            [1832, 160],
        ],
        table: 60,
        train: { x: 1508, cars: 2 },
        reviews: [1.5, 6.5, 8.5, 14.5],
        leaders: [
            { from: [94, 181], to: [103, 210], start: 1.3 },
            { from: [1398, 486], to: [1318, 386], start: 4.22 },
        ],
    },
    mid: {
        media: "((orientation: portrait) and (width > 600px)) or ((orientation: landscape) and (width <= 1000px))",
        width: 640,
        height: 462,
        sky: 42,
        bleed: 260,
        margin: 210,
        seed: 15,
        unit: 0.84,
        people: 0.68,
        deck: 142,
        banks: [92, 556],
        bays: 2,
        tiers: [128, 180],
        dimension: 58,
        ground: [
            [-270, 152],
            [-40, 143],
            [60, 142],
            [82, 144],
            [98, 206],
            [118, 268],
            [160, 338],
            [220, 392],
            [290, 420],
            [350, 430],
            [420, 426],
            [480, 388],
            [526, 318],
            [550, 226],
            [570, 143],
            [660, 141],
            [900, 130],
        ],
        water: [328, 378],
        rocks: [
            [206, 30],
            [462, 28],
        ],
        pines: [
            [-200, 130],
            [-130, 140],
            [-66, 126],
            [-16, 112],
            [668, 120],
            [730, 138],
            [820, 120],
        ],
        table: 40,
        train: { x: 594, cars: 1 },
        reviews: [0.5, 2.5, 5.5, 7.5],
        leaders: [{ from: [562, 384], to: [533, 252], start: 4.22 }],
    },
    tall: {
        media: "(orientation: portrait) and (width <= 600px)",
        width: 480,
        height: 506,
        sky: 54,
        bleed: 260,
        margin: 120,
        seed: 8,
        unit: 0.72,
        people: 0.76,
        deck: 146,
        banks: [66, 434],
        bays: 2,
        tiers: [104, 112, 130],
        dimension: 46,
        ground: [
            [-270, 156],
            [-40, 148],
            [40, 146],
            [56, 147],
            [80, 230],
            [112, 330],
            [156, 410],
            [206, 456],
            [250, 478],
            [310, 476],
            [350, 440],
            [388, 340],
            [420, 220],
            [444, 147],
            [520, 145],
            [750, 134],
        ],
        water: [254, 292],
        rocks: [
            [146, 26],
            [352, 24],
        ],
        pines: [
            [-200, 130],
            [-120, 140],
            [-56, 126],
            [520, 130],
            [580, 140],
            [640, 130],
            [710, 120],
        ],
        table: 24,
        train: { x: 448, cars: 0 },
        reviews: [0.5, 2.5, 5.5, 7.5],
        leaders: [
            { from: [62, 396], to: [85, 234], start: 4.22 },
            { from: [446, 300], to: [455, 152], start: 4.92 },
        ],
    },
} satisfies Record<string, Composition>;

export const noteEnd = (start: number) => start + (start < 4 ? 0.15 : 0.08);

export type CompositionName = keyof typeof compositions;
