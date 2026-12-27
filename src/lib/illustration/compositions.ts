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
    piers: number[];
    mast: { x: number; height: number; cables: number };
    truss: { height: number; panels: number };
    trestleTier: number;
    dimension: number;
    ground: Point[];
    water: Point;
    rocks: Point[];
    pines: Point[];
    table: number;
    crews: number[];
    plumb: number;
    tram: number;
    leaders: Leader[];
}

export const compositions = {
    wide: {
        media: "(orientation: landscape) and (width > 1000px)",
        width: 1440,
        height: 620,
        sky: 225,
        bleed: 340,
        margin: 230,
        seed: 21,
        unit: 1,
        people: 1.22,
        deck: 360,
        piers: [280, 504, 734, 976, 1254],
        mast: { x: 1115, height: 306, cables: 9 },
        truss: { height: 60, panels: 8 },
        trestleTier: 46,
        dimension: 104,
        ground: [
            [-350, 372],
            [-60, 358],
            [180, 360],
            [262, 362],
            [330, 442],
            [430, 520],
            [560, 566],
            [690, 598],
            [760, 606],
            [900, 606],
            [990, 584],
            [1110, 540],
            [1210, 470],
            [1262, 396],
            [1290, 361],
            [1480, 359],
            [1790, 346],
        ],
        water: [690, 970],
        rocks: [
            [612, 62],
            [662, 32],
            [1040, 66],
            [1172, 36],
            [386, 34],
        ],
        pines: [
            [-250, 250],
            [-160, 300],
            [-60, 176],
            [20, 226],
            [1416, 250],
            [1464, 316],
            [1520, 260],
            [1610, 300],
            [1710, 240],
        ],
        table: 150,
        crews: [360, 676, 855, 1022],
        plumb: 118,
        tram: 1326,
        leaders: [
            { from: [231, 313], to: [222, 331], start: 1.3 },
            { from: [790, 462], to: [723, 446], start: 4.4 },
        ],
    },
    mid: {
        media: "((orientation: portrait) and (width > 600px)) or ((orientation: landscape) and (width <= 1000px))",
        width: 640,
        height: 440,
        sky: 36,
        bleed: 260,
        margin: 210,
        seed: 15,
        unit: 0.84,
        people: 1.12,
        deck: 200,
        piers: [104, 214, 318, 442, 562],
        mast: { x: 502, height: 158, cables: 7 },
        truss: { height: 48, panels: 7 },
        trestleTier: 46,
        dimension: 80,
        ground: [
            [-270, 210],
            [-40, 201],
            [60, 200],
            [92, 202],
            [122, 258],
            [180, 318],
            [260, 362],
            [320, 390],
            [370, 398],
            [440, 396],
            [484, 366],
            [530, 306],
            [560, 240],
            [582, 201],
            [660, 199],
            [900, 188],
        ],
        water: [310, 452],
        rocks: [
            [238, 36],
            [474, 28],
            [160, 22],
        ],
        pines: [
            [-200, 200],
            [-130, 230],
            [-66, 190],
            [-16, 160],
            [684, 190],
            [740, 220],
            [820, 190],
        ],
        table: 44,
        crews: [140, 270, 380, 462],
        plumb: 96,
        tram: 606,
        leaders: [],
    },
    tall: {
        media: "(orientation: portrait) and (width <= 600px)",
        width: 480,
        height: 480,
        sky: 58,
        bleed: 260,
        margin: 120,
        seed: 8,
        unit: 0.72,
        people: 1.16,
        deck: 218,
        piers: [72, 160, 240, 346, 438],
        mast: { x: 391, height: 158, cables: 6 },
        truss: { height: 42, panels: 6 },
        trestleTier: 60,
        dimension: 66,
        ground: [
            [-270, 228],
            [-40, 220],
            [40, 218],
            [62, 219],
            [92, 284],
            [140, 360],
            [200, 414],
            [250, 442],
            [290, 450],
            [340, 446],
            [372, 394],
            [416, 308],
            [438, 250],
            [456, 219],
            [520, 217],
            [750, 206],
        ],
        water: [236, 352],
        rocks: [
            [186, 34],
            [366, 24],
        ],
        pines: [
            [-200, 190],
            [-120, 220],
            [-56, 180],
            [520, 190],
            [580, 200],
            [640, 190],
            [710, 170],
        ],
        table: 38,
        crews: [102, 205, 293, 362],
        plumb: 100,
        tram: 446,
        leaders: [
            { from: [262, 292], to: [235, 280], start: 4.4 },
            { from: [444, 330], to: [446, 222], start: 4.85 },
        ],
    },
} satisfies Record<string, Composition>;

export type CompositionName = keyof typeof compositions;
