import { BufferAttribute, BufferGeometry, Color, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Path, Shape, ShapeGeometry, Vector3, type Material } from "three";
import { facade, part, solid, type Part } from "./materials";
import type { Level, TowerModel } from "./model";
import { BASE, FLOOR, HEAD, LEVELS, outline, plan, ring, STEP, type Edge, type P, type Plan } from "./plan";
import { core, furnish, INK, Kit, panes, walls } from "./furnish";

/** Upright walls along an outline; `aWall` carries metres along, metres up and the kind of wall to the façade shader. */
export function wallGeometry(edges: Edge[], y0: number, y1: number, only?: number) {
  const pos: number[] = [], nor: number[] = [], w: number[] = [];
  for (const { a, b, na, nb, kind, u } of edges) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = only ?? kind, h = y1 - y0;
    const A = [a[0], y0, a[1]], B = [b[0], y0, b[1]], C = [b[0], y1, b[1]], D = [a[0], y1, a[1]];
    pos.push(...A, ...D, ...B, ...B, ...D, ...C); const m = [na[0], 0, na[1]], n = [nb[0], 0, nb[1]]; nor.push(...m, ...m, ...n, ...n, ...m, ...n);
    w.push(u, 0, k, u, h, k, u + l, 0, k, u + l, 0, k, u, h, k, u + l, h, k);
  }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3)); g.setAttribute("aWall", new BufferAttribute(new Float32Array(w), 3)); return g;
}
/** A flat plate cut to an outline: top face at y = 0 of the result, going down by t. */
export function plate(points: P[], t: number, hole?: P[]) {
  const s = new Shape(); points.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); s.closePath();
  if (hole) { const h = new Path(); hole.forEach(([x, z], i) => (i ? h.lineTo(x, -z) : h.moveTo(x, -z))); h.closePath(); s.holes.push(h); }
  const g = new ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, -t, 0); return g;
}
export const edgesOf = (p: P[], kind = 0): Edge[] => { let u = 0; return p.map((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n: P = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], e = { a, b, na: n, nb: n, kind, u }; u += l; return e; }); };

const v = (x: number, y: number, z: number) => new Vector3(x, y, z), WHITE = "#eef0ee", LX = 23.7, LZ0 = 0.1, LZ1 = 9.9;
/** Half a cross of the white lattice: two floors make one X. */
function lattice(odd: boolean) {
  const k = new Kit(), h = FLOOR, m = (LZ0 + LZ1) / 2;
  for (const [x, z] of [[LX, LZ0], [LX, LZ1], [21.4, LZ1]]) k.bar(v(x, 0, z), v(x, h, z), 0.2, WHITE, 8);
  if (odd) { k.bar(v(LX, 0, m), v(LX, h, LZ0), 0.16, WHITE).bar(v(LX, 0, m), v(LX, h, LZ1), 0.16, WHITE).bar(v(LX, 0, LZ1), v(21.4, h, LZ1), 0.1, WHITE); }
  else { k.bar(v(LX, 0, LZ0), v(LX, h, m), 0.16, WHITE).bar(v(LX, 0, LZ1), v(LX, h, m), 0.16, WHITE).bar(v(LX, 0, LZ0), v(LX, 0, LZ1), 0.17, WHITE).bar(v(LX, 0, LZ1), v(21.4, 0, LZ1), 0.12, WHITE).bar(v(LX, 0, LZ0), v(21.8, 0, LZ0), 0.12, WHITE).bar(v(21.4, 0, LZ1), v(LX, h, LZ1), 0.1, WHITE); }
  return k.done();
}
function posts() { const k = new Kit(); for (const [x, z] of [[LX, LZ0], [LX, LZ1]]) k.bar(v(x, 0, z), v(x, FLOOR, z), 0.2, WHITE, 8); k.bar(v(LX, 0, LZ0), v(LX, 0, LZ1), 0.12, WHITE).bar(v(LX, 0, LZ1), v(21.4, 0, LZ1), 0.12, WHITE); return k.done(); }

interface Floor extends Level { root: Group; shell: Part; body: Part; lid: Part; lidMesh: Mesh; skin: Mesh; bones: Mesh[]; show: number; cut: number; lift: number; hi: number }
interface Room { group: Group; plan: Plan; stuff: Part; suites: Array<{ id: string; tile: Mesh; mat: MeshStandardMaterial; glow: number }>; grow: number }

export function buildJawhara(): TowerModel {
  const group = new Group(), trash: Array<{ dispose(): void }> = [];
  const keep = <T extends { dispose(): void }>(x: T) => { trash.push(x); return x; };
  const mesh = (g: BufferGeometry, m: Material, cast = true) => { const o = new Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };
  const tint = (g: BufferGeometry, c: string) => { const n = g.getAttribute("position").count, a = new Float32Array(n * 3), q = new Color(c); for (let i = 0; i < n; i++) q.toArray(a, i * 3); g.setAttribute("color", new BufferAttribute(a, 3)); return keep(g); };

  /* ---------- the office levels: two shapes, shared by all ---------- */
  const shape = [false, true].map((wide) => ({ skin: keep(wallGeometry(outline(wide), 0, FLOOR)), slab: tint(plate(ring(wide, -0.04), 0.32), "#8fb0c2"), lid: tint(plate(ring(wide, -0.25), 0.12), "#d9d6cd"), hit: keep(plate(ring(wide, 0.6), FLOOR)) }));
  const lat = [keep(lattice(false)), keep(lattice(true)), keep(posts())], ghost = keep(new MeshBasicMaterial());
  const floors: Floor[] = Array.from({ length: LEVELS }, (_, i) => {
    const s = shape[i < STEP ? 1 : 0], y = BASE + i * FLOOR, root = new Group(), shell = part(i), body = part(), lid = part();
    const skin = mesh(s.skin, keep(facade(shell))), slab = mesh(s.slab, keep(solid(body, { rough: 0.7 }))), lidMesh = mesh(s.lid, keep(solid(lid, { rough: 0.85 }))); lidMesh.position.y = FLOOR - 0.1;
    const frame = mesh(lat[i >= HEAD ? 2 : i % 2], keep(solid(body, { rough: 0.35, metal: 0.25 })));
    const hit = new Mesh(s.hit, ghost); hit.position.y = FLOOR; hit.visible = false; hit.userData.level = i;
    root.position.y = y; root.add(skin, slab, lidMesh, frame, hit); group.add(root);
    return { index: i, label: String(i + 1), y, height: FLOOR, hit, root, shell, body, lid, lidMesh, skin, bones: [slab, frame], show: 1, cut: FLOOR, lift: 0, hi: 0 };
  });

  /* ---------- what stands below and above them ---------- */
  const lower = new Group(), upper = new Group(), low = part(), high = part(40), lowS = part(), highS = part(); group.add(lower, upper);
  const pod: P[] = [[-27, -14.5], [27, -15.5], [33.5, -7], [31.5, 9], [23, 17.5], [-5, 17.5], [-25, 14.5]], pedges = edgesOf([...pod], 4);
  const shops = mesh(keep(wallGeometry(pedges, 0, 13.2)), keep(facade(low, { floor: 4.4, panel: "#a3a9ae", glass: "#7f94a3" })));
  const deck = mesh(tint(plate(pod, 0.4), "#bfc3bf"), keep(solid(lowS)), false); deck.position.y = 13;
  const pk = new Kit();
  pedges.forEach(({ a, b }) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 5.6)), r = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let i = 0; i < n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; pk.box(1.05, 15, 0.95, "#7ba4bd", x, 0, z, r).box(0.3, 9.4, 1.15, WHITE, x, 5, z, r); } });
  for (const [x, z] of [...ring(true, -1.6).filter((_, i) => i % 6 === 0), [20, -9.5], [20, 7.5], [12, 7.5], [4, 7.5], [12, -9.5], [4, -9.5], [-4, -9.5]] as P[]) pk.tube(0.55, 5.2, "#8fb3c7", x, 13, z, 12);
  pk.box(20, 5.2, 7, "#40525a", 8, 13, -2.5);
  lower.add(shops, deck, mesh(keep(pk.done()), keep(solid(lowS, { rough: 0.5, metal: 0.15 }))));

  const top = BASE + LEVELS * FLOOR; upper.position.y = top;
  const band = mesh(keep(wallGeometry(outline(true, 0.5), 0, 6.4, 5)), keep(facade(high, { panel: "#7ba6c0" }))); // the overhanging crown
  const under = mesh(tint(plate(ring(true, 0.5), 0.5), "#5f7c8e"), keep(solid(highS)), true); under.position.y = 0.45;
  const roof = mesh(tint(plate(ring(true, 0.3), 0.4), "#b7bcb9"), keep(solid(highS)), false); roof.position.y = 5.6;
  const uk = new Kit(); // leaning sheet over the lattice, its two fins, the plant and the mast
  const sheet = new BufferGeometry(), q = [LX - 0.1, -1, LZ0 - 0.4, LX - 0.1, -1, LZ1 + 0.4, 25.4, 11.5, LZ1 + 0.4, 25.4, 11.5, LZ0 - 0.4];
  sheet.setAttribute("position", new BufferAttribute(new Float32Array([0, 3, 1, 1, 3, 2, 0, 1, 3, 1, 2, 3].flatMap((i) => [q[i * 3] - (i < 0 ? 1 : 0), q[i * 3 + 1], q[i * 3 + 2]])), 3)); sheet.computeVertexNormals(); uk.add(sheet, "#7ba6c0");
  for (const z of [LZ0 - 0.4, LZ1 + 0.4]) { const f = new Shape(); f.moveTo(19.6, -1); f.lineTo(LX, -1); f.lineTo(25.5, 15); f.quadraticCurveTo(23.2, 9.5, 19.6, 6.6); f.closePath(); const g = new ExtrudeGeometry(f, { depth: 0.35, bevelEnabled: false }); uk.add(g, "#83acc4", 0, 0, z - 0.17); }
  uk.box(9, 2.6, 6, "#8e9a9c", 4, 5.6, -3).box(5, 1.8, 4, "#7d898b", -5, 5.6, 1).box(3, 1.4, 3, "#99a4a5", 12, 5.6, -5);
  for (const [x, z] of [[16.6, -0.6], [17.8, -0.6], [16.6, 0.6], [17.8, 0.6]]) uk.box(0.13, 13, 0.13, "#d8dcda", x, 5.6, z);
  for (let i = 0; i < 9; i++) uk.box(1.3, 0.09, 0.09, "#d8dcda", 17.2, 6 + i * 1.45, 0.6).box(0.09, 0.09, 1.3, "#d8dcda", 16.6, 6.7 + i * 1.45, 0);
  uk.tube(0.09, 13, "#d8dcda", 17.2, 18.6, 0, 6, 0.04);
  upper.add(band, under, roof, mesh(keep(uk.done()), keep(solid(highS, { rough: 0.45, metal: 0.2, double: true }))));
  const ends = { low: { show: 1, y: 0 }, high: { show: 1, y: 0 } };

  /* ---------- the furnished floor, made when first opened ---------- */
  const rooms = new Map<boolean, Room>();
  const room = (wide: boolean): Room => {
    const had = rooms.get(wide); if (had) return had;
    const p = plan(wide), g = new Group(), stuff = part(); g.visible = false; group.add(g);
    const base = mesh(tint(plate(ring(wide, -0.05), 0.04), "#d9d4c8"), keep(solid(part(), { rough: 0.55 })), false); base.position.y = 0.03; g.add(base);
    const k = new Kit(), fr = new Kit(), gl = new Kit(); walls(k, p.core); core(k, p.lifts, p.stairs);
    p.suites.forEach((s) => { walls(k, s.walls); furnish(k, s.things); panes(gl, fr, s.walls); });
    for (let i = 0; i < 6; i++) k.box(0.7, 2.62, 0.7, INK.wall, -3.6 + i * 5, 0, 8.1); // columns on the glass side
    g.add(mesh(keep(k.done()), keep(solid(stuff, { rough: 0.6 }))), mesh(keep(fr.done()), keep(solid(stuff, { rough: 0.4 }))));
    const pane = keep(solid(stuff, { rough: 0.05, metal: 0 })); pane.transparent = true; pane.opacity = 0.22; pane.depthWrite = false; g.add(mesh(keep(gl.done()), pane, false));
    const suites = p.suites.map((s) => {
      const f = new Shape(); s.poly.forEach(([x, z], i) => (i ? f.lineTo(x, -z) : f.moveTo(x, -z)));
      const geo = keep(new ShapeGeometry(f)); geo.rotateX(-Math.PI / 2); const mat = keep(new MeshStandardMaterial({ color: s.id === "C" || s.id === "A" ? "#cbb08b" : "#b5b7b0", roughness: 0.7, emissive: new Color("#ff9d35"), emissiveIntensity: 0 }));
      const tile = mesh(geo, mat, false); tile.position.y = 0.045; g.add(tile); return { id: s.id, tile, mat, glow: 0 };
    });
    const r: Room = { group: g, plan: p, stuff, suites, grow: 0 }; rooms.set(wide, r); return r;
  };

  let moving = false;
  const go = (now: number, to: number, l: number, dt: number) => { const n = to + (now - to) * Math.exp(-l * dt); if (Math.abs(n - to) < 0.0015) return to; moving = true; return n; };
  let shown: number | null = null; // the level the furnished floor is standing on

  const model: TowerModel = {
    group, levels: floors, height: top + 24, place: { x: 839.7, z: 1188.9, turn: -1.736 },
    planOf: (i) => plan(i < STEP),
    pointOf(i, suite, out = new Vector3()) {
      const f = floors[i]; out.set(24.5, f.root.position.y + FLOOR / 2, 11);
      if (suite) { const s = plan(i < STEP).suites.find((x) => x.id === suite); if (s) out.set(s.at[0], f.root.position.y + 1.6, s.at[1]); }
      return out;
    },
    update(dt, { hover, level, spread, suite, suiteHover, still }) {
      moving = false; const s = still ? 1e3 : 1, mid = LEVELS / 2, open = level !== null;
      for (const f of floors) {
        const i = f.index, d = level === null ? 0 : i - level, near = 1 / (1 + Math.abs(d) * 0.05), me = open && d === 0;
        const off = open ? (d === 0 ? 0 : d > 0 ? 26 + d * 2.6 : -9 + d * 1.6) : (i - mid) * spread * 3.4 + mid * spread * 2.2;
        f.lift = go(f.lift, off, (open ? 2.6 : 3.4) * near * s, dt); f.root.position.y = f.y + f.lift;
        f.show = go(f.show, !open || me ? 1 : 0, (open ? 4.2 : 3) * near * s, dt); f.shell.uFade.value = f.body.uFade.value = f.show;
        const lidTo = me ? 0 : f.show; f.lid.uFade.value = go(f.lid.uFade.value, lidTo, 5 * s, dt); f.lidMesh.position.y = FLOOR - 0.1 + (1 - f.lid.uFade.value) * (me ? 5 : 0); f.lidMesh.visible = f.lid.uFade.value > 0.01; f.lidMesh.castShadow = f.lid.uFade.value > 0.6;
        f.cut = go(f.cut, me ? 0.82 : FLOOR, (me ? 2.2 : 4) * s, dt); f.shell.uCut.value = f.cut >= FLOOR ? 1e4 : f.cut;
        f.hi = go(f.hi, !open && hover === i ? 1 : 0, 11 * s, dt); f.shell.uHi.value = f.hi; f.body.uHi.value = f.hi * 0.5;
        f.root.visible = f.show > 0.01; f.skin.castShadow = f.show > 0.6 && f.cut > 3; f.bones[0].castShadow = f.show > 0.6;
        f.bones[1].visible = !(me && f.cut < 2.4); f.bones[1].castShadow = f.show > 0.6;
      }
      const e = ends; e.low.show = go(e.low.show, open ? 0 : 1, 3.4 * s, dt); e.low.y = go(e.low.y, open ? -34 : 0, 1.8 * s, dt); e.high.show = go(e.high.show, open ? 0 : 1, 3.4 * s, dt); e.high.y = go(e.high.y, open ? 70 : (LEVELS - mid) * spread * 3.4 + mid * spread * 2.2, 2.4 * s, dt);
      low.uFade.value = lowS.uFade.value = e.low.show; high.uFade.value = highS.uFade.value = e.high.show; lower.position.y = e.low.y; upper.position.y = top + e.high.y; lower.visible = e.low.show > 0.01; upper.visible = e.high.show > 0.01;
      lower.traverse((o) => { if (o !== lower) o.castShadow = e.low.show > 0.6; }); upper.traverse((o) => { if (o !== upper) o.castShadow = e.high.show > 0.6; });

      // Furniture rises out of the floor once the level lies open, and sinks back before it closes or another level takes its place.
      if (level !== null && shown !== level) { const old = shown === null ? null : rooms.get(shown < STEP); if (!old || old.grow < 0.02) { if (old) old.group.visible = false; shown = level; } }
      if (shown !== null) {
        const r = room(shown < STEP), f = floors[shown], here = level === shown;
        r.grow = go(r.grow, here && f.cut < 1.7 ? 1 : 0, (here ? 3.2 : 6) * s, dt); r.group.visible = r.grow > 0.004 || here; r.group.position.y = f.root.position.y;
        r.stuff.uGrow.value = Math.max(0.001, r.grow);
        for (const t of r.suites) { t.glow = go(t.glow, suite === t.id ? 1 : suiteHover === t.id ? 0.55 : 0, 9 * s, dt); t.mat.emissiveIntensity = t.glow * 0.42; }
        if (!here && r.grow === 0) { r.group.visible = false; shown = null; }
      }
      return moving;
    },
    dispose() { trash.forEach((x) => x.dispose()); },
  };
  group.position.set(model.place.x, 0, model.place.z); group.rotation.y = model.place.turn;
  return model;
}
