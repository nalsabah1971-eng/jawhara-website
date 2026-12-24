import city from "../data/city.json";

/**
 * The aperture: the one gesture of this site. A photograph opens through a window cut to the footprint of its own
 * building on the city plan (src/data/city.json), and grows until it fills the frame. Towers whose exact footprint is not
 * matched on the map use a neutral window instead: a circle for the Pearls, a plain square for Silk.
 * Shapes are kept as points around a centre, scaled so that the nearest edge is 1 away from it.
 */
type P = [number, number];
const circle: P[] = Array.from({ length: 40 }, (_, i) => [Math.cos((i / 40) * 2 * Math.PI), Math.sin((i / 40) * 2 * Math.PI)]);
const square: P[] = [[-1, -1.5], [1, -1.5], [1, 1.5], [-1, 1.5]];

function parse(d: string): P[] {
  const pts: P[] = []; let x = 0, y = 0;
  for (const [, c, a, b] of d.matchAll(/([Ml])\s*(-?[\d.]+)[ ,]?(-?[\d.]+)/g)) {
    if (c === "M") { x = +a; y = +b; } else { x += +a; y += +b; }
    pts.push([x, y]);
  }
  const box = (k: 0 | 1) => (Math.min(...pts.map((p) => p[k])) + Math.max(...pts.map((p) => p[k]))) / 2;
  const cx = box(0), cy = box(1), q = pts.map(([u, v]): P => [u - cx, v - cy]);
  const near = Math.min(...q.map((p, i) => { // distance from the centre to each side
    const r = q[(i + 1) % q.length], dx = r[0] - p[0], dy = r[1] - p[1], l = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, -(p[0] * dx + p[1] * dy) / l));
    return Math.hypot(p[0] + t * dx, p[1] + t * dy);
  }));
  return q.map(([u, v]): P => [u / near, v / near]);
}
const cache = new Map<string, P[]>();
export function shapeOf(slug?: string): P[] {
  if (!slug) return square;
  let s = cache.get(slug);
  if (!s) { const d = (city.towers as Record<string, { shape: string }>)[slug]?.shape; s = d ? parse(d) : slug.startsWith("pearl") ? circle : square; cache.set(slug, s); }
  return s;
}
/** clip-path for progress 0…1, opening at (cx, cy) in a box of w × h. At 1 the window lies completely outside the box. */
export function aperture(slug: string | undefined, p: number, w: number, h: number, cx = 0.5, cy = 0.5) {
  const x = w * cx, y = h * cy, s = p * Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.01;
  return `polygon(${shapeOf(slug).map(([u, v]) => `${(x + u * s).toFixed(1)}px ${(y + v * s).toFixed(1)}px`).join(",")})`;
}
