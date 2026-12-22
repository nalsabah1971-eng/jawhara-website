import { BufferAttribute, BufferGeometry, Color, Group, Mesh, PlaneGeometry, ShapeUtils, TextureLoader, Vector2, Vector3, NoColorSpace, LinearFilter } from "three";
import { edgesOf, plate, wallGeometry } from "./jawhara";
import { facade, part, plaster, sheet, solid, type Part } from "./materials";
import { Kit } from "./furnish";
import type { P } from "./plan";

export interface CityData { frame: number[]; at: Record<string, P>; own: Record<string, { h: number; p: number[] }>; b: number[][] }
export interface City { group: Group; tops: Record<string, Vector3>; radius: number; pins: Group; /** Stands down a tower's massing or marker while its own model is there. */ yield(slug: string, on: boolean): void; /** Takes the company's other towers out of the line of sight. */ clear(x: number, z: number, az: number, on: boolean, dt: number): boolean }

/** The company's towers whose footprint is on the open map stand in glass; the heights are the map's own and only approximate. */
const TOWERS: Record<string, { kind: number; glass: string; panel: string }> = {
  "shaikha-tower": { kind: 3, glass: "#2459a6", panel: "#f1efea" }, "downtown-tower": { kind: 0, glass: "#2d64a4", panel: "#eceae4" }, "salwa-tower": { kind: 0, glass: "#2a62b0", panel: "#f1efea" },
};
/** For the others only the street is known: a marker, never an invented building. */
const PINS = ["pearl-tower-1", "pearl-tower-2", "silk-tower"], PIN = 190;
/** Kuwait City's own range: sandstone, cream and white render, some brick, blue and green glass. Which block wears which is chosen here, not surveyed. */
const WALLS = ["#dcc29a", "#efe6d6", "#f4f2ec", "#cfb48f", "#e6d8bd", "#dcd8d0", "#bd9c7c", "#f0e2c6", "#cfc3ae"], GLASS = ["#5b93b8", "#7fa9bd", "#46759c", "#8fb2c4", "#5f9aa3"], ROOFS = ["#d8d0c0", "#c4bfb5", "#e5dfd2", "#b9ad9b"];
const ccw = (p: P[]) => (p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) < 0 ? p.slice().reverse() : p);

export async function buildCity(base: string): Promise<City> {
  const [data, mask] = await Promise.all([fetch(`${base}model/city.json`).then((r) => r.json() as Promise<CityData>), new TextureLoader().loadAsync(`${base}model/ground.webp`)]);
  mask.colorSpace = NoColorSpace; mask.minFilter = LinearFilter; mask.generateMipmaps = false;
  const group = new Group(), pos: number[] = [], nor: number[] = [], col: number[] = [], wal: number[] = [];
  const spots = Object.values(data.at), low = new Color(), tone = new Color(), roof = new Color();
  data.b.forEach((r, n) => {
    const h = r[0], p: P[] = []; let x = r[1] / 2, z = r[2] / 2; p.push([x, z]); for (let i = 3; i < r.length; i += 2) { x += r[i] / 2; z += r[i + 1] / 2; p.push([x, z]); }
    const q = ccw(p), cx = q.reduce((s, a) => s + a[0], 0) / q.length, cz = q.reduce((s, a) => s + a[1], 0) / q.length;
    if (q.length < 3 || spots.some(([a, b], i) => Math.hypot(a - cx, b - cz) < (i === 0 ? 42 : 24))) return; // room for the company's own towers
    const pick = ((n * 7919) % 101) / 101, glass = h > 45 ? pick < 0.42 : pick < 0.07, hues = glass ? GLASS : WALLS; tone.set(h > 350 ? "#d5d6d2" : hues[(n * 31) % hues.length]); low.copy(tone).multiplyScalar(0.72); roof.set(ROOFS[(n * 13) % ROOFS.length]);
    for (const e of edgesOf(q)) { const A = [e.a[0], 0, e.a[1]], B = [e.b[0], 0, e.b[1]], C = [e.b[0], h, e.b[1]], D = [e.a[0], h, e.a[1]], l = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]); pos.push(...A, ...D, ...B, ...B, ...D, ...C); for (let i = 0; i < 6; i++) nor.push(e.na[0], 0, e.na[1]); const u = e.u, k = h > 350 ? 0 : n + 1 + (glass ? 0.5 : 0); /* the two landmarks stay plain */ wal.push(u, 0, k, u, h, k, u + l, 0, k, u + l, 0, k, u, h, k, u + l, h, k); const g = [low.r, low.g, low.b], t = [tone.r, tone.g, tone.b]; col.push(...g, ...t, ...g, ...g, ...t, ...t); }
    const flat = q.map(([a, b]) => new Vector2(a, -b)); for (const tri of ShapeUtils.triangulateShape(flat, [])) { const a = tri.map((i) => q[i]), up = (a[1][0] - a[0][0]) * -(a[2][1] - a[0][1]) + (a[1][1] - a[0][1]) * (a[2][0] - a[0][0]) > 0 ? a : [a[0], a[2], a[1]]; for (const [px, pz] of up) { pos.push(px, h, pz); nor.push(0, 1, 0); col.push(roof.r, roof.g, roof.b); wal.push(0, 0, 0); } }
  });
  const g = new BufferGeometry(); for (const [k, a] of [["position", pos], ["normal", nor], ["color", col], ["aWall", wal]] as const) g.setAttribute(k, new BufferAttribute(new Float32Array(a), 3));
  const blocks = new Mesh(g, plaster()); blocks.castShadow = blocks.receiveShadow = true; group.add(blocks);
  const ground = new Mesh(new PlaneGeometry(30000, 30000), sheet(mask, data.frame)); ground.rotation.x = -Math.PI / 2; ground.position.set(2300, 0, 1250); ground.receiveShadow = true; group.add(ground);

  const tops: Record<string, Vector3> = { "al-jawhara-tower": new Vector3(data.at["al-jawhara-tower"][0], 158, data.at["al-jawhara-tower"][1]) };
  const fades: Array<{ slug: string; away: boolean; x: number; z: number; p: Part; o: Mesh[]; t: number }> = [];
  for (const [slug, t] of Object.entries(TOWERS)) {
    const own = data.own[slug]; if (!own) continue; const h = own.h, x = own.p[0];
    const p = ccw(Array.from({ length: own.p.length / 2 }, (_, i): P => [own.p[i * 2], own.p[i * 2 + 1]]));
    const own1 = part(Math.round(x) % 40), skin = new Mesh(wallGeometry(edgesOf(p, t.kind), 0, h), facade(own1, { glass: t.glass, panel: t.panel, band: t.panel })), lid = plate(p, 1), c = new Float32Array(lid.getAttribute("position").count * 3).fill(0.75); lid.setAttribute("color", new BufferAttribute(c, 3));
    const cap = new Mesh(lid, solid(own1)); cap.position.y = h; skin.castShadow = skin.receiveShadow = true; skin.userData.slug = cap.userData.slug = slug; group.add(skin, cap);
    const cx = p.reduce((s, a) => s + a[0], 0) / p.length, cz = p.reduce((s, a) => s + a[1], 0) / p.length; tops[slug] = new Vector3(cx, h + 8, cz); fades.push({ slug, away: false, x: cx, z: cz, p: own1, o: [skin, cap], t: 1 });
  }
  const pins = new Group(); group.add(pins);
  PINS.forEach((slug, i) => { const [x, z] = data.at[slug], h = PIN + (i === 1 ? 70 : 0), k = new Kit().bar(new Vector3(x, 0, z), new Vector3(x, h, z), 2.4, "#e8902a", 8); const m = new Mesh(k.done(), solid(part())); m.name = slug; pins.add(m); tops[slug] = new Vector3(x, h + 4, z); });
  return { group, tops, radius: 2600, pins, yield(slug, on) { for (const f of fades) if (f.slug === slug) { f.away = on; f.o.forEach((o) => { o.visible = !on && f.t > 0.01; }); } const p = pins.getObjectByName(slug); if (p) p.visible = !on; }, clear(x, z, az, on, dt) {
    let moving = false;
    for (const f of fades) {
      const dx = f.x - x, dz = f.z - z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz) - az, off = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))), goal = on && d > 5 && d < 420 && off < 0.42 ? 0 : 1;
      if (f.t !== goal) { f.t = goal + (f.t - goal) * Math.exp(-5 * dt); if (Math.abs(f.t - goal) < 0.01) f.t = goal; f.p.uFade.value = f.t; f.o.forEach((o) => { o.visible = f.t > 0.01 && !f.away; }); moving = true; }
    }
    return moving;
  } };
}
