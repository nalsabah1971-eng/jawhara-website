import { figures, N } from "./towers";

/**
 * A shot is everything the picture depends on, as one row of numbers: where the camera is, where the pearl is, the colours of the hour,
 * and for every tower how far it is drawn, built, hazed and named. Any two shots can be mixed; that is all the site's camera work.
 */
export const S = { x: 0, y: 1, z: 2, hor: 3, px: 4, py: 5, pr: 6, c0: 7, c1: 10, c2: 13, glow: 16, ink: 19, tint: 22, shade: 25, lamps: 26, fill: 27, mist: 28, drawn: 29, built: 29 + N, haze: 29 + 2 * N, name: 29 + 3 * N, calm: 29 + 4 * N } as const;
export const LEN = 30 + 4 * N;
export type Shot = Float32Array;
export const TAN = 0.3; // half the height of the picture at distance 1: the lens never changes, the camera moves

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
/** One day over the bay. sky: above, middle, horizon. ink: the drawing. tint: what the hour does to the photographs (1 = as taken). */
interface Hour { sky: [string, string, string]; glow: string; ink: string; tint: [number, number, number]; shade: number; lamps: number; pearl: [number, number, number] }
export const hours = {
  /** the first red of the morning, between the two */
  red: { sky: ["#4a1a1c", "#a8432c", "#f0a368"], glow: "#ffd09a", ink: "#ffd9b0", tint: [0.86, 0.72, 0.68], shade: 0.5, lamps: 0.3, pearl: [0, 0.4, 0.3] },
  before: { sky: ["#0d0a10", "#1b1118", "#3a1c20"], glow: "#c96a4a", ink: "#e9c9a6", tint: [0.3, 0.26, 0.34], shade: 0.3, lamps: 0.7, pearl: [0, -0.2, 0.2] },
  day: { sky: ["#c89f6b", "#e2c293", "#f8e9cd"], glow: "#fff1d8", ink: "#5a3a26", tint: [0.98, 0.96, 0.93], shade: 0.42, lamps: 0, pearl: [-0.42, 1.02, 0.34] },
  "al-jawhara-tower": { sky: ["#cf7f58", "#e6a97f", "#f8dcb8"], glow: "#ffe3bd", ink: "#5b2a1c", tint: [1.04, 1, 0.96], shade: 0.4, lamps: 0, pearl: [-0.55, 0.5, 0.26] },
  "silk-tower": { sky: ["#cdbb9c", "#e0d1b5", "#f6eddb"], glow: "#fffaf0", ink: "#3c4148", tint: [1.03, 1.02, 1], shade: 0.35, lamps: 0, pearl: [-0.5, 1.0, 0.24] },
  "shaikha-tower": { sky: ["#d29a35", "#e6b85f", "#f6dfa9"], glow: "#fff3cf", ink: "#5a3b0c", tint: [1.02, 1, 0.98], shade: 0.34, lamps: 0, pearl: [-0.42, 1.18, 0.27] },
  "downtown-tower": { sky: ["#b8705f", "#d69c8a", "#f1d0bd"], glow: "#ffe9da", ink: "#57231d", tint: [1.03, 0.99, 0.97], shade: 0.38, lamps: 0, pearl: [-0.62, 0.86, 0.25] },
  "salwa-tower": { sky: ["#7a1f18", "#b43c25", "#ee8f55"], glow: "#ffc98d", ink: "#ffd9b0", tint: [1.03, 0.95, 0.9], shade: 0.5, lamps: 0, pearl: [-0.5, 0.42, 0.33] },
  "pearl-tower-2": { sky: ["#2b1024", "#6a2338", "#c9685a"], glow: "#ffb79a", ink: "#ffd3bd", tint: [0.92, 0.82, 0.82], shade: 0.55, lamps: 0.2, pearl: [-0.52, 0.66, 0.24] },
  "pearl-tower-1": { sky: ["#050914", "#0d1830", "#294064"], glow: "#cfdcf2", ink: "#a9c1e6", tint: [0.7, 0.72, 0.8], shade: 0.5, lamps: 1, pearl: [-0.5, 1.12, 0.17] },
  night: { sky: ["#050813", "#0c162c", "#2b3f60"], glow: "#cfdcf2", ink: "#a9c1e6", tint: [0.5, 0.58, 0.8], shade: 0.6, lamps: 1, pearl: [0.18, 1.12, 0.15] },
  dusk: { sky: ["#2b1024", "#7a2a35", "#e08a62"], glow: "#ffc79d", ink: "#ffd9bd", tint: [0.86, 0.74, 0.74], shade: 0.55, lamps: 0.5, pearl: [0.3, 0.3, 0.3] },
} satisfies Record<string, Hour>;
export type HourName = keyof typeof hours;

export interface View { aspect: number; rtl: boolean; tall: boolean }
export const viewOf = (w: number, h: number, rtl: boolean): View => ({ aspect: w / h, rtl, tall: w / h < 0.82 });
/** Where a tower stands on this screen. An Arabic page reads the skyline from the right. */
export const place = (i: number, v: View): [number, number, number] => { const [x, z, h] = v.tall ? figures[i].tall : figures[i].at; return [v.rtl ? -x : x, z, h]; };

function hour(s: Shot, name: HourName, v: View) {
  const h = hours[name];
  h.sky.forEach((c, i) => s.set(rgb(c), S.c0 + i * 3));
  s.set(rgb(h.glow), S.glow); s.set(rgb(h.ink), S.ink); s.set(h.tint, S.tint);
  s[S.shade] = h.shade; s[S.lamps] = h.lamps; s[S.fill] = 0.42; s[S.mist] = 1;
  s[S.px] = h.pearl[0] * (v.rtl ? -1 : 1) * (v.tall ? 0.8 : Math.min(v.aspect, 2)); s[S.py] = h.pearl[1]; s[S.pr] = h.pearl[2] * (v.tall ? 0.8 : 1);
}

export interface Ask { shot: string; /** another shot on a tall screen */ tall?: string; hour?: HourName; /** leasing: the towers that suit the brief */ match?: string[]; /** the tower under the hand */ over?: string; /** how much of the tower (or of the whole skyline) is built */ build?: number }
/** The whole skyline. */
function wide(v: View, name: HourName, opt: { hor: number; fit: number; y?: number; dx?: number }): Shot {
  const s = new Float32Array(LEN); hour(s, name, v);
  const need = v.tall ? 2.42 : Math.max(2.62 / v.aspect, 1.62);
  s[S.x] = (opt.dx ?? 0) * (v.rtl ? -1 : 1); s[S.y] = opt.y ?? 0.06; s[S.z] = (need * opt.fit) / 2 / TAN; s[S.hor] = opt.hor; s[S.calm] = 0.9;
  for (let i = 0; i < N; i++) { s[S.drawn + i] = 1; s[S.built + i] = 1; s[S.haze + i] = Math.max(0, -place(i, v)[1]) * 0.3; }
  return s;
}
/** One tower. side: how far from the middle of the screen it stands (share of the half width, towards the end of the line). */
function one(v: View, i: number, opt: { size: number; hor: number; side: number; name: number }, at = figures[i].slug as HourName): Shot {
  const s = new Float32Array(LEN), f = figures[i], [x, z, h] = place(i, v); hour(s, at, v);
  const room = v.tall ? Math.max(h / opt.size, (h * f.ratio) / (0.8 * v.aspect)) : h / opt.size; // height of the picture at the tower
  const d = room / 2 / TAN;
  s[S.x] = x - opt.side * (v.rtl ? -1 : 1) * TAN * v.aspect * d; s[S.y] = 0.045; s[S.z] = z + d; s[S.hor] = opt.hor;
  for (let k = 0; k < N; k++) { const on = k === i; s[S.drawn + k] = 1; s[S.built + k] = on ? 1 : 0; s[S.haze + k] = on ? 0 : 0.55; if (!on && place(k, v)[1] > z + 0.02) s[S.drawn + k] = 0; }
  s[S.name + i] = opt.name; s[S.calm] = v.tall ? 0.8 : 0.3; s[S.fill] = 0.2;
  return s;
}

/** On a tower's own page the pearl stands behind the building, clear of the words. */
function near(s: Shot, v: View) { s[S.px] = (v.tall ? 0.24 : 0.46 * v.aspect - 0.22) * (v.rtl ? -1 : 1); s[S.py] = v.tall ? 0.72 : 1.12; s[S.pr] = v.tall ? 0.26 : 0.3; s[S.calm] = v.tall ? 0.8 : 0.3; return s; }

export function shot(ask: Ask, v: View): Shot {
  if (v.tall && ask.tall) ask = { ...ask, shot: ask.tall };
  let s: Shot;
  const i = figures.findIndex((f) => ask.shot.endsWith(f.slug));
  if (ask.shot === "before") { s = wide(v, "before", { hor: v.tall ? -0.04 : -0.42, fit: v.tall ? 0.72 : 0.5, y: 0.03, dx: 0.12 }); for (let k = 0; k < N; k++) { s[S.drawn + k] = 0; s[S.built + k] = 0; } }
  else if (i >= 0) s = ask.shot.startsWith("near:") ? near(one(v, i, { size: v.tall ? 0.5 : 0.86, hor: v.tall ? -0.2 : -0.84, side: v.tall ? 0 : 0.46, name: 0 }, ask.hour), v) : one(v, i, { size: v.tall ? 0.49 : 0.78, hor: v.tall ? -0.25 : -0.74, side: v.tall ? 0 : 0.46, name: 1 });
  else if (ask.shot === "band") { s = wide(v, ask.hour ?? "day", { hor: v.tall ? -0.64 : -0.74, fit: v.tall ? 1.36 : 1.28, y: 0.05 }); s[S.px] = 0.31 * v.aspect * (v.rtl ? -1 : 1); s[S.py] = 0.7; s[S.pr] = v.tall ? 0.2 : 0.28; }
  else if (ask.shot === "far") s = wide(v, ask.hour ?? "night", { hor: v.tall ? 0.16 : 0.02, fit: v.tall ? 1.3 : 1.5 });
  else s = wide(v, ask.hour ?? "day", { hor: v.tall ? -0.04 : -0.42, fit: v.tall ? 1.24 : 1 });
  if (ask.build !== undefined) for (let k = 0; k < N; k++) if (i < 0 || k === i) s[S.built + k] = ask.build;
  if (ask.match) figures.forEach((f, k) => { if (!ask.match!.includes(f.slug)) { s[S.built + k] = 0; s[S.haze + k] = 0.45; } });
  if (ask.over) figures.forEach((f, k) => { if (f.slug !== ask.over) s[S.haze + k] = Math.max(s[S.haze + k], 0.62); });
  return s;
}
/** The name stands behind its tower: it starts at the margin and ends just inside the building. [middle x, base y, z, greatest width, greatest height] */
export function nameAt(i: number, v: View): [number, number, number, number, number] {
  const s = shot({ shot: `tower:${figures[i].slug}` }, v), [x, z, h] = place(i, v), f = figures[i], back = 0.2, d = s[S.z] - z + back, half = TAN * v.aspect * d, dir = v.rtl ? -1 : 1;
  if (v.tall) return [s[S.x], h * 1.035, z - back, half * 1.86, h * 0.17];
  const edge = s[S.x] + ((x - dir * f.ratio * h * 0.3 - s[S.x]) * d) / (d - back), start = s[S.x] - dir * half * 0.925;
  return [(start + edge) / 2, h * 0.41, z - back, Math.abs(edge - start), h * 0.5];
}
export function mix(out: Shot, a: Shot, b: Shot, t: number) { for (let i = 0; i < LEN; i++) out[i] = a[i] + (b[i] - a[i]) * t; return out; }
