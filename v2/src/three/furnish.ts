import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, IcosahedronGeometry, Matrix4, Euler, Quaternion, Vector3 } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { P, Thing, Wall } from "./plan";

/** Collects coloured primitives and hands them back as one mesh, so that a whole suite is a single draw call. */
export class Kit {
  private g: BufferGeometry[] = []; private m = new Matrix4(); private base = new Matrix4();
  place(x: number, y: number, z: number, r = 0) { this.base.compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(0, r, 0)), new Vector3(1, 1, 1)); return this; }
  add(geo: BufferGeometry, color: string, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute("uv"); g.clearGroups();
    g.applyMatrix4(this.m.compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(rx, ry, rz)), new Vector3(1, 1, 1))).applyMatrix4(this.base);
    const c = new Color(color), n = g.getAttribute("position").count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3);
    g.setAttribute("color", new BufferAttribute(a, 3)); this.g.push(g); return this;
  }
  /** A box standing on y. */
  box(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, ry = 0) { return this.add(new BoxGeometry(w, h, d), color, x, y + h / 2, z, 0, ry); }
  tube(r: number, h: number, color: string, x = 0, y = 0, z = 0, seg = 14, r2 = r) { return this.add(new CylinderGeometry(r2, r, h, seg), color, x, y + h / 2, z); }
  /** A round bar between two points. */
  bar(a: Vector3, b: Vector3, r: number, color: string, seg = 6) {
    const d = b.clone().sub(a), l = d.length(), q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()), e = new Euler().setFromQuaternion(q), m = a.clone().add(b).multiplyScalar(0.5);
    return this.add(new CylinderGeometry(r, r, l, seg), color, m.x, m.y, m.z, e.x, e.y, e.z);
  }
  done() { const g = mergeGeometries(this.g) ?? new BufferGeometry(); this.g.forEach((x) => x.dispose()); this.g = []; return g; }
}
export const INK = { oak: "#d3b48a", dark: "#22292b", white: "#f3efe7", seat: "#2d5a66", seat2: "#8a8f8b", cap: "#17272d", wall: "#f1ece2", leaf: "#58734a", leaf2: "#6f8a58", pot: "#b9b2a5", rug: "#3c6470", steel: "#9aa4a6", screen: "#101a1e" };

function chair(k: Kit, x: number, z: number, r: number, c = INK.seat) {
  const s = Math.sin(r), co = Math.cos(r); k.tube(0.03, 0.42, INK.dark, x, 0, z, 6).tube(0.26, 0.04, INK.dark, x, 0, z, 5).box(0.48, 0.09, 0.46, c, x, 0.42, z, r).box(0.46, 0.5, 0.07, c, x - s * 0.24, 0.5, z - co * 0.24, r);
}
/** Things look towards their own +z. */
export function furnish(k: Kit, things: Thing[]) {
  for (const { t, x, z, r = 0, n = 0 } of things) {
    k.place(x, 0, z, r);
    if (t === "desk") { k.box(1.7, 0.05, 0.8, INK.oak, 0, 0.71).box(0.05, 0.71, 0.7, INK.dark, -0.78).box(0.05, 0.71, 0.7, INK.dark, 0.78).box(0.62, 0.36, 0.03, INK.screen, 0, 0.86, 0.18).box(0.06, 0.12, 0.06, INK.dark, 0, 0.75, 0.2).box(0.42, 0.02, 0.14, INK.white, 0, 0.76, -0.12); chair(k, 0, -0.72, 0); }
    if (t === "bench") for (const s of [-1, 1]) for (const i of [-1, 1]) { k.box(1.44, 0.05, 0.74, INK.oak, i * 0.74, 0.71, s * 0.39).box(0.6, 0.34, 0.03, INK.screen, i * 0.74, 0.87, s * 0.12); chair(k, i * 0.74, s * 1.08, s > 0 ? Math.PI : 0); if (s > 0) k.box(0.05, 0.71, 1.3, INK.dark, i * 1.42).box(1.4, 0.34, 0.03, "#7f9a9d", i * 0.74, 0.76); }
    if (t === "round") { k.tube(0.16, 0.7, INK.dark).tube(n > 6 ? 1.45 : 0.85, 0.06, INK.oak, 0, 0.7, 0, 40); const q = (n > 6 ? 1.45 : 0.85) + 0.42; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; chair(k, Math.sin(a) * q, Math.cos(a) * q, a + Math.PI, n > 6 ? INK.seat : INK.seat2); } }
    if (t === "table") { const l = n * 0.82 + 0.4; k.box(l, 0.07, 1.25, INK.oak, 0, 0.69).box(l * 0.5, 0.69, 0.3, INK.dark); for (let i = 0; i < n; i++) for (const s of [-1, 1]) chair(k, (i - (n - 1) / 2) * 0.82, s * 0.98, s > 0 ? Math.PI : 0); }
    if (t === "sofa") { k.box(2.1, 0.4, 0.85, INK.seat, 0, 0.06).box(2.1, 0.42, 0.2, INK.seat, 0, 0.42, -0.34).box(0.18, 0.56, 0.85, INK.seat, -1.05, 0.06).box(0.18, 0.56, 0.85, INK.seat, 1.05, 0.06).tube(0.42, 0.34, INK.oak, 0, 0, 1.15, 24); }
    if (t === "plant") { k.tube(0.26, 0.5, INK.pot, 0, 0, 0, 14, 0.32); for (let i = 0; i < 7; i++) { const a = i * 2.4, q = i ? 0.26 : 0; k.add(new IcosahedronGeometry(0.3 + (i % 3) * 0.07, 0), i % 2 ? INK.leaf : INK.leaf2, Math.cos(a) * q, 0.82 + (i % 4) * 0.2, Math.sin(a) * q, i, i, 0); } }
    if (t === "executive") { k.box(2, 0.06, 0.95, INK.oak, 0, 0.7).box(1.7, 0.6, 0.04, INK.oak, 0, 0.08, 0.38).box(0.06, 0.7, 0.85, INK.dark, -0.95).box(0.06, 0.7, 0.85, INK.dark, 0.95).box(0.6, 0.36, 0.03, INK.screen, 0.35, 0.86, 0.1); chair(k, 0, -0.85, 0, INK.dark); chair(k, -0.5, 1.15, Math.PI, INK.seat2); chair(k, 0.5, 1.15, Math.PI, INK.seat2); }
    if (t === "shelf") k.box(2.4, 1.9, 0.36, INK.oak).box(2.2, 0.04, 0.37, INK.dark, 0, 0.6, 0.01).box(2.2, 0.04, 0.37, INK.dark, 0, 1.2, 0.01);
    if (t === "reception") k.box(2.6, 1.05, 0.55, INK.white).box(2.7, 0.06, 0.72, INK.oak, 0, 1.05);
    if (t === "rug") k.tube(n, 0.025, INK.rug, 0, 0, 0, 48).tube(n - 0.25, 0.03, "#4c7682", 0, 0, 0, 48);
    if (t === "screen") k.box(1.9, 1.1, 0.06, INK.screen, 0, 0.9);
  }
  k.place(0, 0, 0);
}
export const WALL = 2.55;
export function walls(k: Kit, list: Wall[], h = WALL, d = 0.16) {
  for (const { a, b, glass } of list) { if (glass) continue; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) + d, r = -Math.atan2(b[1] - a[1], b[0] - a[0]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; k.box(l, h, d, INK.wall, x, 0, z, r).box(l + 0.004, 0.05, d + 0.004, INK.cap, x, h, z, r); }
}
export function panes(k: Kit, frames: Kit, list: Wall[], h = 2.3) {
  for (const { a, b, glass } of list) { if (!glass) continue; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), r = -Math.atan2(b[1] - a[1], b[0] - a[0]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; k.box(l, h, 0.02, "#bfdbe0", x, 0, z, r); frames.box(l, 0.06, 0.06, INK.cap, x, h, z, r).box(l, 0.05, 0.05, INK.cap, x, 0, z, r); const c = Math.max(1, Math.round(l / 1.3)); for (let i = 0; i <= c; i++) frames.box(0.045, h, 0.05, INK.cap, a[0] + ((b[0] - a[0]) * i) / c, 0, a[1] + ((b[1] - a[1]) * i) / c, r); }
}
export function core(k: Kit, lifts: P[], stairs: P[]) {
  for (const [x, z] of lifts) k.box(1.75, 0.06, 2.6, "#3a4649", x, 0, z).box(1.7, 2.3, 0.08, INK.steel, x, 0, -0.95).box(0.02, 2.3, 0.1, INK.cap, x, 0, -0.95).box(1.5, 2.1, 1.7, "#59676a", x, 0, z - 0.4);
  for (const [x, z] of stairs) for (let i = 0; i < 9; i++) k.box(1.2, 0.17 * (i + 1), 0.3, "#d5cfc3", x - 0.65, 0, z + 1.4 - i * 0.3).box(1.2, 0.17 * (18 - i), 0.3, "#d5cfc3", x + 0.65, 0, z + 1.4 - i * 0.3 - (8 - 2 * i) * -0.0);
}
