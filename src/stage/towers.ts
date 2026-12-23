import sizes from "./sizes.json";

/**
 * The seven, as they stand in the skyline. Order, distance and height are the picture's, not the city's: the page says so.
 *  folds  the real corners of the building in its photograph: [across at the top, across at the base, depth], left to right, as shares of
 *         the picture's width; depth in tower heights, 0 at the corner nearest to us. It gives the photograph a relief for light and
 *         parallax. It is not a model of the building.
 *  at     [x, distance, height] on a wide screen; tall on a phone
 */
export interface Figure { slug: string; ratio: number; folds: Array<[number, number, number]>; at: [number, number, number]; tall: [number, number, number]; lamps?: 1 }
const ratio = (s: keyof typeof sizes) => sizes[s][0] / sizes[s][1];

export const figures: Figure[] = [
  { slug: "al-jawhara-tower", ratio: ratio("al-jawhara-tower"), folds: [[0, 0, -0.16], [0.56, 0.44, 0], [0.81, 0.79, -0.03], [1, 1, -0.12]], at: [-1.06, 0.1, 0.94], tall: [-0.46, 0.5, 0.8] },
  { slug: "silk-tower", ratio: ratio("silk-tower"), folds: [[0, 0, -0.16], [0.4, 0.19, -0.05], [0.45, 0.3, 0], [1, 1, -0.12]], at: [-0.7, 0.42, 0.78], tall: [-0.17, 0.62, 0.72] },
  { slug: "shaikha-tower", ratio: ratio("shaikha-tower"), folds: [[0, 0, -0.07], [0.245, 0.245, 0], [0.57, 0.57, -0.02], [0.72, 0.72, -0.03], [0.74, 0.74, 0], [1, 1, -0.01]], at: [-0.42, -0.5, 1.22], tall: [-0.36, -0.7, 1.42] },
  { slug: "downtown-tower", ratio: ratio("downtown-tower"), folds: [[0, 0, -0.14], [0.29, 0.1, 0], [0.55, 0.67, -0.03], [0.64, 0.7, 0], [1, 1, -0.07]], at: [0.0, 0.2, 1.03], tall: [0.2, 0.45, 0.84] },
  { slug: "salwa-tower", ratio: ratio("salwa-tower"), folds: [[0, 0, -0.15], [0.335, 0.365, 0], [0.625, 0.655, -0.01], [0.93, 0.93, -0.02], [1, 1, -0.05]], at: [0.41, -0.6, 1.27], tall: [0.02, -0.75, 1.54] },
  { slug: "pearl-tower-2", ratio: ratio("pearl-tower-2"), folds: [[0, 0, -0.04], [0.57, 0.437, 0], [1, 1, -0.15]], at: [0.7, 0.3, 0.94], tall: [0.5, 0.35, 0.78] },
  { slug: "pearl-tower-1", ratio: ratio("pearl-tower-1"), folds: [[0, 0, 0], [0.45, 0.46, -0.004], [1, 1, -0.05]], at: [1.04, -0.16, 1.1], tall: [0.38, -0.6, 1.22], lamps: 1 },
];
export const N = figures.length;
export const indexOf = (slug: string) => figures.findIndex((f) => f.slug === slug);
