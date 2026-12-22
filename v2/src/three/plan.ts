import type { L10n } from "@data/types";

/**
 * Plan of the illustrative Al Jawhara Tower, in metres. x runs along the building (white lattice at x = 22, rounded end at x < -12),
 * z across it (long glass side at z = 9). The outline follows the tower's footprint on the open city map and the
 * photographs. The rooms and furniture are an example of how such a floor can be used; they are not the tower's real layout.
 */
export type P = [number, number];
export const FLOOR = 3.9, LEVELS = 27, STEP = 14, HEAD = 22; // levels 0…13 wide rounded end, 14… narrow; lattice bracing below HEAD
export const BASE = 18.4; // where the first office level of the model begins: shops, then an open level
/** kind of wall: 0 glass, 1 banded, 2 panels with one slot window, 3 panels with glass strips, 5 panels */
export interface Edge { a: P; b: P; na: P; nb: P; kind: number; u: number }
const C: P = [-12, 1];

export function outline(wide: boolean, pad = 0): Edge[] {
  const R = (wide ? 12.4 : 10) + pad, k = wide ? 1 : 0, out: Edge[] = [], Z0 = -11 - pad, Z1 = 9 + pad, X1 = 22 + pad;
  const line = (a: P, b: P, kind: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; out.push({ a, b, na: n, nb: n, kind, u: 0 }); };
  const t0 = Math.asin((Z1 - C[1]) / R), end = wide ? Math.PI + Math.asin(Math.min(1, (C[1] - Z0) / R)) : Math.PI * 1.5;
  const at = (t: number): P => [C[0] + Math.cos(t) * R, C[1] + Math.sin(t) * R];
  line([X1, Z0], [X1, 0], 2); line([X1, 0], [X1, Z1], 0); line([X1, Z1], at(t0), 0);
  const N = 44; let u = 0;
  for (let i = 0; i < N; i++) { const p = t0 + ((end - t0) * i) / N, q = t0 + ((end - t0) * (i + 1)) / N; out.push({ a: at(p), b: at(q), na: [Math.cos(p), Math.sin(p)], nb: [Math.cos(q), Math.sin(q)], kind: k, u }); u += R * (q - p); }
  const last = at(end); if (last[1] > Z0 + 0.05) line(last, [last[0], Z0], 5);
  line([last[0], Z0], [X1, Z0], 3);
  return out;
}
export const ring = (wide: boolean, pad = 0): P[] => outline(wide, pad).map((e) => e.a);

/** Keeps the part of a polygon on one side of a line parallel to an axis. */
function clip(p: P[], axis: 0 | 1, at: number, keep: 1 | -1): P[] {
  const out: P[] = [];
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], da = (a[axis] - at) * keep, db = (b[axis] - at) * keep; if (da >= 0) out.push(a); if (da * db < 0) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } });
  return out;
}
export const inside = (p: P[], x: number, z: number) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };

export type Item = "desk" | "bench" | "chair" | "round" | "table" | "sofa" | "plant" | "executive" | "shelf" | "reception" | "rug" | "screen";
export interface Thing { t: Item; x: number; z: number; r?: number; n?: number }
export interface Wall { a: P; b: P; glass?: boolean }
export interface Suite { id: string; poly: P[]; at: P; name: L10n; note: L10n; things: Thing[]; walls: Wall[] }
export interface Plan { ring: P[]; suites: Suite[]; core: Wall[]; lifts: P[]; stairs: P[]; /** lifts and stairs as one block on the drawing: x, z, width, depth */ block?: [number, number, number, number]; /** what the camera looks at when the floor opens */ mid?: P }

/** The box around an outline: left, top, width, depth. */
export const span = (p: P[]) => { const x = p.map((a) => a[0]), z = p.map((a) => a[1]), l = Math.min(...x), t = Math.min(...z); return [l, t, Math.max(...x) - l, Math.max(...z) - t] as const; };

const A = -4.6, B = 8, IN = 0.35; // the lines between suites; clearance from the façade
export function plan(wide: boolean): Plan {
  const o = ring(wide, -IN), R = (wide ? 12.4 : 10) - IN, th: Thing[] = [];
  const t0 = 1.15, t1 = wide ? 4.2 : 4.35, n = wide ? 8 : 7;
  for (let i = 0; i < n; i++) { const t = t0 + ((t1 - t0) * i) / (n - 1), r = R - 2.1; th.push({ t: "desk", x: C[0] + Math.cos(t) * r, z: C[1] + Math.sin(t) * r, r: -t + Math.PI / 2 }); }
  for (let i = 0; i < 5; i++) { const t = 1.75 + i * 0.62, r = R - 4.9; if (wide) th.push({ t: "desk", x: C[0] + Math.cos(t) * r, z: C[1] + Math.sin(t) * r, r: -t + Math.PI / 2 }); }
  th.push({ t: "rug", x: -12.4, z: 1, n: 3.4 }, { t: "round", x: -12.4, z: 1, n: 8 }, { t: "sofa", x: -6.4, z: -4.6, r: -Math.PI / 2 }, { t: "plant", x: -6, z: -7.6 }, { t: "plant", x: -6.2, z: 6.6 }, { t: "reception", x: -7.4, z: 3.6, r: -Math.PI / 2 });
  const suites: Suite[] = [
    { id: "A", poly: clip(o, 0, A, -1), at: [-12, 1], name: { en: "Suite in the rounded end", ar: "مكتب في الطرف المستدير" }, note: { en: "Desks along the curved glass, a round meeting table in the middle", ar: "مكاتب بمحاذاة الزجاج المنحني وطاولة اجتماعات مستديرة في الوسط" }, things: th,
      walls: [{ a: [A, -10.65], b: [A, -0.8] }, { a: [A, 0.9], b: [A, 8.65] }] },
    { id: "B", poly: clip(clip(clip(o, 0, A, 1), 0, B, -1), 1, 1.1, 1), at: [2, 5], name: { en: "Open-plan suite", ar: "مكتب مفتوح" }, note: { en: "Shared benches on the long glass side and one meeting room", ar: "مكاتب مشتركة على الواجهة الزجاجية الطويلة وغرفة اجتماعات" },
      things: [{ t: "bench", x: 2.6, z: 6.6 }, { t: "bench", x: 6, z: 6.6 }, { t: "bench", x: 6, z: 3.1 }, { t: "table", x: -2.3, z: 5.4, r: Math.PI / 2, n: 3 }, { t: "screen", x: -4.42, z: 5.4, r: Math.PI / 2 }, { t: "plant", x: 0.9, z: 8 }, { t: "sofa", x: 1.4, z: 2, r: 0 }],
      walls: [{ a: [A, 1.1], b: [1.6, 1.1] }, { a: [3, 1.1], b: [B, 1.1] }, { a: [0.1, 2.9], b: [0.1, 8.65], glass: true }, { a: [A, 2.9], b: [-1.4, 2.9], glass: true }] },
    { id: "C", poly: clip(clip(o, 0, B, 1), 1, 1.1, 1), at: [15, 5], name: { en: "Corner suite behind the lattice", ar: "مكتب الزاوية خلف الشبك الأبيض" }, note: { en: "A boardroom at the corner, with desks and a reception beside it", ar: "قاعة مجلس إدارة في الزاوية وبجانبها مكاتب واستقبال" },
      things: [{ t: "table", x: 18.3, z: 5, r: Math.PI / 2, n: 5 }, { t: "screen", x: 18.3, z: 1.32 }, { t: "bench", x: 11.1, z: 6.6 }, { t: "reception", x: 12.6, z: 3 }, { t: "plant", x: 14.6, z: 8 }, { t: "plant", x: 9, z: 2 }, { t: "sofa", x: 9.1, z: 3.6, r: Math.PI / 2 }],
      walls: [{ a: [B, 1.1], b: [B, 8.65] }, { a: [B, 1.1], b: [10.2, 1.1] }, { a: [11.6, 1.1], b: [21.6, 1.1] }, { a: [15.3, 1.1], b: [15.3, 6.4], glass: true }, { a: [15.3, 7.6], b: [15.3, 8.65], glass: true }] },
    { id: "D", poly: clip(clip(o, 0, A, 1), 1, -6.1, -1), at: [8.5, -8.4], name: { en: "Private offices", ar: "مكاتب خاصة" }, note: { en: "Four closed offices and a small meeting room", ar: "أربعة مكاتب مغلقة وغرفة اجتماعات صغيرة" },
      things: [...[-2, 3.2, 8.4, 13.6].flatMap((x): Thing[] => [{ t: "executive", x, z: -8.6 }, { t: "shelf", x: x + 2.1, z: -9.2, r: Math.PI / 2 }]), { t: "round", x: 18.8, z: -8.5, n: 5 }],
      walls: [...[0.6, 5.8, 11, 16.2].map((x): Wall => ({ a: [x, -10.65], b: [x, -6.1] })), ...[A, 0.6, 5.8, 11, 16.2].map((x, i): Wall => ({ a: [x + 1.3, -6.1], b: [[0.6, 5.8, 11, 16.2, 21.6][i], -6.1], glass: true }))] },
  ];
  const c0 = 1, c1 = 16, z0 = -4.9, z1 = -0.9;
  const core: Wall[] = [{ a: [c0, z0], b: [c1, z0] }, { a: [c0, z0], b: [c0, z1] }, { a: [c1, z0], b: [c1, z1] }, { a: [c0, z1], b: [2, z1] }, { a: [3.1, z1], b: [4.4, z1] }, { a: [12.4, z1], b: [13.9, z1] }, { a: [15, z1], b: [c1, z1] }, ...[4.4, 6.4, 8.4, 10.4, 12.4].map((x): Wall => ({ a: [x, z0], b: [x, z1] }))];
  return { ring: o, suites, core, block: [c0, z0, c1 - c0, z1 - z0], mid: [2, 0], lifts: [[5.4, -2.6], [7.4, -2.6], [9.4, -2.6], [11.4, -2.6]], stairs: [[2.7, -2.9], [14.2, -2.9]] };
}
