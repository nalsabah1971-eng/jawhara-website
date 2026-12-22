import { Box3, BoxGeometry, Color, Group, Mesh, MeshBasicMaterial, Vector3, type Material, type MeshStandardMaterial, type Object3D } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { dissolve, part, type Part } from "./materials";
import type { Level, TowerModel, TowerSource } from "./model";

/**
 * A tower from its own drawings. Export one GLB (metres, y up, the ground at y = 0) and name the parts by level, counting from 1:
 *   L01_facade   the outer wall; cut open at 0.8 m when the level is chosen
 *   L01_ceiling  lifts away when the level is chosen
 *   L01_slab     and anything else on the level: stays
 *   L01_inside   rooms and furniture; only drawn while the level is open
 *   L01_suite_A  the floor of one unit, which lights up; "A" is the id used in the plan
 * Everything without a level (podium, crown, mast) moves away downwards or upwards. Compress with `gltfpack -cc -kn -km` (‑kn keeps the names).
 */
export interface GlbOptions { place: TowerModel["place"]; planOf: TowerSource["planOf"]; url?: string }
type Role = "facade" | "ceiling" | "slab" | "inside" | "suite";
interface Piece { mesh: Mesh; role: Role; id?: string }
interface Floor extends Level { root: Group; pieces: Piece[]; body: Part; skin: Part; lid: Part; inner: Part; lift: number; show: number; cut: number; hi: number; glow: Record<string, number>; mid: Vector3; edge: Vector3 }

export const loadGlb = async (file: string, o: GlbOptions): Promise<TowerModel> => {
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  return towerOf((await loader.loadAsync(o.url ?? `${import.meta.env.BASE_URL}model/${file}`)).scene, o);
};

const NAME = /^L(\d+)_(facade|ceiling|slab|inside|suite)?_?([A-Za-z0-9]*)/i;
/** The name on the part itself or on the nearest node above it. */
const nameOf = (m: Object3D) => { for (let n: Object3D | null = m; n; n = n.parent) { const r = NAME.exec(n.name); if (r) return { level: Number(r[1]), role: (r[2]?.toLowerCase() ?? "slab") as Role, id: r[3]?.toUpperCase() }; } return null; };

export function towerOf(scene: Object3D, { place, planOf }: GlbOptions): TowerModel {
  scene.updateMatrixWorld(true);
  const group = new Group(), trash = new Set<{ dispose(): void }>(), by = new Map<number, Piece[]>(), rest: Mesh[] = [], made = new Map<Part, Map<Material, Material>>(), ghost = new MeshBasicMaterial(); trash.add(ghost);
  scene.traverse((n) => { const m = n as Mesh; if (!m.isMesh) return; const at = nameOf(m); if (at) by.set(at.level, [...(by.get(at.level) ?? []), { mesh: m, role: at.role, id: at.id }]); else rest.push(m); });
  if (!by.size) throw new Error("No parts named L01_… in this model");
  const dress = (m: Mesh, p: Part) => { // each part of each level dissolves by itself, so it needs its own copy of the material
    const had = made.get(p) ?? new Map<Material, Material>(); made.set(p, had); trash.add(m.geometry);
    const one = (x: Material) => { let c = had.get(x); if (!c) { c = dissolve(x.clone(), p); had.set(x, c); trash.add(c); } return c; };
    m.material = Array.isArray(m.material) ? m.material.map(one) : one(m.material); m.castShadow = m.receiveShadow = true;
  };
  const list = [...by].sort((a, b) => a[0] - b[0]), boxes = list.map(([, ps]) => { const b = new Box3(); ps.forEach((p) => b.expandByObject(p.mesh)); return b; });
  const floors: Floor[] = list.map(([, pieces], index) => {
    const box = boxes[index], y = box.min.y, height = index + 1 < list.length ? boxes[index + 1].min.y - y : box.max.y - y, size = box.getSize(new Vector3()), mid = box.getCenter(new Vector3()), root = new Group();
    root.position.y = y; group.add(root); root.updateMatrixWorld(true);
    const f = { index, label: String(index + 1), y, height, root, pieces, body: part(), skin: part(), lid: part(), inner: part(), lift: 0, show: 1, cut: height, hi: 0, glow: {}, mid, edge: new Vector3(box.max.x + 1, height / 2, box.max.z) } as unknown as Floor;
    for (const p of pieces) { root.attach(p.mesh); dress(p.mesh, p.role === "facade" ? f.skin : p.role === "ceiling" ? f.lid : p.role === "slab" ? f.body : f.inner); if (p.role === "suite") { p.mesh.castShadow = false; f.glow[p.id!] = 0; const m = p.mesh.material as MeshStandardMaterial; if (m.emissive) m.emissive = new Color("#ff9d35"); } }
    f.hit = new Mesh(new BoxGeometry(size.x, height, size.z), ghost); f.hit.position.set(mid.x, height / 2, mid.z); f.hit.visible = false; f.hit.userData.level = index; root.add(f.hit); trash.add(f.hit.geometry);
    return f;
  });
  const n = floors.length, middle = n / 2, step = floors[0].height, lower = new Group(), upper = new Group(), low = part(), high = part(), half = (floors[0].y + floors[n - 1].y) / 2; group.add(lower, upper);
  for (const m of rest) { const up = new Box3().setFromObject(m).getCenter(new Vector3()).y > half; (up ? upper : lower).attach(m); dress(m, up ? high : low); }
  const height = new Box3().setFromObject(group).max.y, ends = { lowShow: 1, lowY: 0, highShow: 1, highY: 0 };

  let moving = false;
  const go = (now: number, to: number, l: number, dt: number) => { const v = to + (now - to) * Math.exp(-l * dt); if (Math.abs(v - to) < 0.0015) return to; moving = true; return v; };
  group.position.set(place.x, 0, place.z); group.rotation.y = place.turn;
  return {
    group, levels: floors, place, height, planOf,
    pointOf(i, suite, out = new Vector3()) {
      const f = floors[i]; if (!suite) return out.copy(f.edge).setY(f.root.position.y + f.height / 2);
      const tile = f.pieces.find((p) => p.role === "suite" && p.id === suite)?.mesh, at = planOf(i)?.suites.find((s) => s.id === suite)?.at;
      if (tile) { new Box3().setFromObject(tile).getCenter(out); group.worldToLocal(out); } else if (at) out.set(at[0], 0, at[1]); else out.copy(f.mid);
      return out.setY(f.root.position.y + 1.6);
    },
    update(dt, { hover, level, spread, suite, suiteHover, still }) {
      moving = false; const s = still ? 1e3 : 1, open = level !== null, gap = step * 0.87;
      for (const f of floors) {
        const d = level === null ? 0 : f.index - level, me = open && d === 0, near = 1 / (1 + Math.abs(d) * 0.05), off = open ? (me ? 0 : d > 0 ? 26 + d * 2.6 : -9 + d * 1.6) : (f.index - middle) * spread * gap + middle * spread * gap * 0.65;
        f.lift = go(f.lift, off, (open ? 2.6 : 3.4) * near * s, dt); f.root.position.y = f.y + f.lift;
        f.show = go(f.show, !open || me ? 1 : 0, (open ? 4.2 : 3) * near * s, dt); f.body.uFade.value = f.skin.uFade.value = f.show; f.root.visible = f.show > 0.01;
        f.lid.uFade.value = go(f.lid.uFade.value, me ? 0 : f.show, 5 * s, dt); f.inner.uFade.value = go(f.inner.uFade.value, me ? 1 : 0, (me ? 3.2 : 6) * s, dt);
        f.cut = go(f.cut, me ? 0.82 : f.height, (me ? 2.2 : 4) * s, dt); f.skin.uCut.value = f.cut >= f.height ? 1e4 : f.root.position.y + f.cut;
        f.hi = go(f.hi, !open && hover === f.index ? 1 : 0, 11 * s, dt); f.skin.uHi.value = f.hi; f.body.uHi.value = f.hi * 0.5;
        for (const p of f.pieces) {
          const v = p.role === "ceiling" ? f.lid.uFade.value : p.role === "inside" || p.role === "suite" ? f.inner.uFade.value : f.show; p.mesh.visible = v > 0.01; if (p.role !== "suite") p.mesh.castShadow = v > 0.6 && (p.role !== "facade" || f.cut > 3);
          if (p.role === "suite") { const g = (f.glow[p.id!] = go(f.glow[p.id!], me && suite === p.id ? 1 : me && suiteHover === p.id ? 0.55 : 0, 9 * s, dt)), m = p.mesh.material as MeshStandardMaterial; if (m.emissive) m.emissiveIntensity = g * 0.42; }
        }
      }
      const e = ends; e.lowShow = go(e.lowShow, open ? 0 : 1, 3.4 * s, dt); e.lowY = go(e.lowY, open ? -34 : 0, 1.8 * s, dt); e.highShow = go(e.highShow, open ? 0 : 1, 3.4 * s, dt); e.highY = go(e.highY, open ? 70 : (n - middle) * spread * gap + middle * spread * gap * 0.65, 2.4 * s, dt);
      low.uFade.value = e.lowShow; high.uFade.value = e.highShow; lower.position.y = e.lowY; upper.position.y = e.highY; lower.visible = e.lowShow > 0.01; upper.visible = e.highShow > 0.01;
      return moving;
    },
    dispose() { trash.forEach((x) => x.dispose()); },
  };
}
