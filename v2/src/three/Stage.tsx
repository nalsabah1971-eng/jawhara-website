import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { NeutralToneMapping, Color, DirectionalLight, FogExp2, HemisphereLight, Mesh, Object3D, PCFShadowMap, PMREMGenerator, Raycaster, Scene, SphereGeometry, Vector2, Vector3, type PerspectiveCamera, type WebGLRenderTarget } from "three";
import { gsap } from "gsap";
import { live, onStage, setStage, stage, tags } from "../lib/stage";
import { emptyLook, lookAt } from "./look";
import { G, sky, skyUniforms } from "./materials";
import type { TowerModel } from "./model";
import { buildCity, type City } from "./city";
import { inside, span } from "./plan";
import { sourceOf, sources } from "./registry";

/** Where the camera stands: around a target, in compass-like angles; sx, sy push the picture aside to make room for text. */
interface View { x: number; y: number; z: number; az: number; pol: number; d: number; sx: number; sy: number; fog: number; haze: number; reach: number }
const D = Math.PI / 180, TURN = -1.736, DAWN = 8.4 /* when the opening flight begins */, J = { x: 839, z: 1189 };
const view = (o: Partial<View>): View => ({ x: J.x, y: 74, z: J.z, az: -34 * D, pol: 80 * D, d: 400, sx: 0, sy: 0, fog: 0.00042, haze: 0, reach: 260, ...o });
const lerp = (a: View, b: View, t: number) => Object.fromEntries((Object.keys(a) as (keyof View)[]).map((k) => [k, a[k] + (b[k] - a[k]) * t])) as unknown as View;
const smooth = (t: number) => t * t * (3 - 2 * t), clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function views(w: number, h: number, rtl: boolean) {
  const tall = w / h < 0.85, s = rtl ? -1 : 1, k = tall ? clamp(0.62 / (w / h), 1, 1.5) : 1;
  const start = view({ x: 1750, y: 0, z: 1050, az: -14 * D, pol: 48 * D, d: 3000, fog: 0.00013, reach: 1500 });
  const hero = view(tall ? { y: 58, az: -17 * D, pol: 85 * D, d: 470 * k, sy: 0.12 } : { y: 76, az: -17 * D, pol: 85 * D, d: 400, sx: -0.2 * s });
  const open = view(tall ? { y: 118, az: -78 * D, pol: 71 * D, d: 520 * k, sy: 0.13 } : { y: 116, az: -78 * D, pol: 72 * D, d: 430, sx: -0.18 * s });
  const all = view(tall ? { x: 2060, y: 0, z: 1330, az: 90 * D, pol: 36 * D, d: 11600, fog: 0.00004, reach: 1800, sy: 0.09 } : { x: 2000, y: 0, z: 1400, az: -50 * D, pol: 58 * D, d: 7300 / (w / h), fog: 0.00007, reach: 1700, sy: -0.05, sx: 0.03 });
  const explore = view(tall ? { y: 78, az: -24 * D, pol: 78 * D, d: 540 * k, sy: 0.04 } : { y: 78, az: -24 * D, pol: 78 * D, d: 430 });
  const map = view(tall ? { x: 2060, y: 0, z: 1330, az: 90 * D, pol: 32 * D, d: 10600, fog: 0.00004, reach: 1800, sy: -0.06 } : { x: 1950, y: 0, z: 1400, az: -50 * D, pol: 52 * D, d: (rtl ? 9500 : 8900) / (w / h), fog: 0.00006, reach: 1800, sx: rtl ? Math.max(0.1, 160 / w) : -Math.max(0.18, 265 / w), sy: -0.03 });
  return { start, hero, open, all, explore, map, tall, k, s };
}

function Director({ rtl, still }: { rtl: boolean; still: boolean }) {
  const { gl, scene, camera, size, invalidate, setDpr } = useThree();
  const cam = useRef<View>(view({})), user = useRef({ az: 0, pol: 0, zoom: 1, vaz: 0, vpol: 0, held: false }), tween = useRef<gsap.core.Tween | null>(null), free = useRef(false), arrive = useRef(() => {}), shown = useRef(sources[0].slug), swap = useRef(async (_: string) => {});
  const V = useMemo(() => views(size.width, size.height, rtl), [size.width, size.height, rtl]), vr = useRef(V); vr.current = V;
  const tower = useRef<TowerModel | null>(null), city = useRef<City | null>(null), spread = useRef(0), scroll = useRef(0), look = useRef(emptyLook());
  const rig = useMemo(() => {
    const sun = new DirectionalLight("#fff", 1), hemi = new HemisphereLight("#fff", "#8b8478", 0.5), su = skyUniforms(), eu = skyUniforms(); eu.uEnv.value = 1;
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.5; sun.shadow.radius = 3;
    const dome = new Mesh(new SphereGeometry(1, 48, 32), sky(su)); dome.frustumCulled = false; dome.renderOrder = 10;
    const envScene = new Scene(); envScene.add(new Mesh(new SphereGeometry(50, 48, 32), sky(eu)));
    return { sun, hemi, dome, envScene, su, eu, at: new Object3D(), env: null as WebGLRenderTarget | null, hour: -1, target: 16.4, last: 0, reach: 0 };
  }, []);

  useEffect(() => { // the scene
    let gone = false; const pm = new PMREMGenerator(gl); (rig as { pm?: PMREMGenerator }).pm = pm;
    scene.fog = new FogExp2("#ddd", 0.0004); scene.add(rig.sun, rig.hemi, rig.dome, rig.at); rig.sun.target = rig.at;
    gl.shadowMap.autoUpdate = false;
    (async () => {
      const wants = stage().mode === "explore" ? stage().building : sources[0].slug, from = sourceOf(wants) ?? sources[0], t = await from.load(); if (gone) return; tower.current = t; shown.current = from.slug; scene.add(t.group);
      const c = await buildCity(import.meta.env.BASE_URL); if (gone) return; city.current = c; scene.add(c.group); c.yield(shown.current, true);
      gl.shadowMap.needsUpdate = true; const m = stage().mode;
      if (m !== "home") { arrive.current(); free.current = true; } else Object.assign(cam.current, live.scroll > 0.05 || still ? vr.current.hero : vr.current.start);
      live.intro = m === "home" && live.scroll < 0.05 && !still ? 0 : 1;
      rig.target = live.intro < 1 ? DAWN : stage().hour; light(rig.target); await gl.compileAsync(scene, camera).catch(() => {}); if (gone) return;
      gl.render(scene, camera); requestAnimationFrame(() => { setStage({ ready: true }); if (live.intro < 1 && location.search !== "?start") gsap.to(live, { intro: 1, duration: 5.2, ease: "power3.inOut", onUpdate: invalidate }); invalidate(); });
    })().catch((e) => { console.warn("3D model unavailable", e); setStage({ failed: true }); });
    return () => { gone = true; tower.current?.dispose(); if (tower.current) scene.remove(tower.current.group); if (city.current) scene.remove(city.current.group); pm.dispose(); rig.env?.dispose(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const light = (hour: number) => {
    const l = lookAt(hour, look.current), pm = (rig as { pm?: PMREMGenerator }).pm; rig.hour = hour;
    for (const u of [rig.su, rig.eu]) { u.uHorizon.value.copy(l.horizon); u.uZenith.value.copy(l.zenith); u.uSun.value.copy(l.sun); u.uGround.value.copy(l.ground); u.uDir.value.copy(l.dir); u.uPower.value = l.power * (l.night > 0.8 ? 0.2 : 1); }
    rig.sun.color.copy(l.sun); rig.sun.intensity = l.power; rig.hemi.color.copy(l.zenith).lerp(new Color("#ffffff"), 0.45); rig.hemi.groundColor.copy(l.horizon).multiplyScalar(0.6); rig.hemi.intensity = l.fill * 0.7;
    (scene.fog as FogExp2).color.copy(l.horizon); G.uNight.value = l.night; G.uHazeColor.value.copy(l.horizon);
    if (pm) { const next = pm.fromScene(rig.envScene, 0, 0.1, 100); rig.env?.dispose(); rig.env = next; scene.environment = next.texture; scene.environmentIntensity = 0.35 + l.fill * 0.55; }
    gl.shadowMap.needsUpdate = true;
  };

  /* ---------- reacting to the page ---------- */
  useEffect(() => {
    let was = { ...stage() };
    const fly = (to: View, dur: number, ease = "power3.inOut") => {
      const c = cam.current, u = user.current; c.az += u.az; c.pol += u.pol; c.d *= u.zoom; Object.assign(u, { az: 0, pol: 0, zoom: 1, vaz: 0, vpol: 0 });
      const az = to.az + Math.round((c.az - to.az) / (2 * Math.PI)) * 2 * Math.PI; tween.current?.kill(); free.current = true;
      if (still) { Object.assign(c, to, { az }); invalidate(); return; }
      tween.current = gsap.to(c, { ...to, az, duration: dur, ease, onUpdate: invalidate, overwrite: true });
    };
    /** The whole building from outside: the first tower's view, carried over to wherever another tower stands and however tall it is; further back while its floors are apart. */
    const outside = () => {
      const v = vr.current.explore, t = tower.current; if (!t) return v; const k = Math.max(0.6, t.height / 148), apart = stage().spread;
      return { ...v, x: t.place.x, z: t.place.z, y: v.y * k * (apart ? 1.36 : 1), az: v.az + t.place.turn - TURN, d: v.d * k * (apart ? (vr.current.tall ? 1.36 : 1.46) : 1) };
    };
    const floorView = () => {
      const s = stage(), v = vr.current, t = tower.current, i = s.level; if (i === null || !t) return outside();
      const y = t.levels[i].y, room = t.planOf(i), box = room ? span(room.ring) : null, mid = room?.mid ?? (box ? [box[0] + box[2] / 2, box[1] + box[3] / 2] : [0, 0]), wide = box ? Math.max(box[2], box[3] * 1.6) / 46 : 1, turn = t.place.turn - TURN;
      const p = new Vector3(mid[0] - (v.tall ? 1 : 0), 0, mid[1]); if (s.suite) { const at = room?.suites.find((x) => x.id === s.suite)?.at; if (at) p.set(at[0] * 0.95, 0, at[1] * 0.8); }
      p.applyAxisAngle(new Vector3(0, 1, 0), t.place.turn);
      return view({ x: t.place.x + p.x, z: t.place.z + p.z, y: y + 1, az: turn + (v.tall ? -99.5 * D : s.suite ? -74 * D : -66 * D), pol: v.tall ? 24 * D : s.suite ? 47 * D : 43 * D, d: wide * (v.tall ? (s.suite ? 74 : 124) / (size.width / size.height) : (size.width / size.height < 1.5 ? 116 : 94) * (s.suite ? 0.72 : 1)), sx: v.tall ? 0 : -Math.max(0.16, 225 / size.width) * v.s, sy: v.tall ? 0.16 : 0, haze: 0.86, reach: 60, fog: 0.0009 });
    };
    const near = (p: Vector3) => view({ x: p.x, z: p.z, y: 60, az: vr.current.tall ? 60 * D : -26 * D, pol: 62 * D, d: vr.current.tall ? 1750 : 800, fog: 0.0003, reach: 420, sx: vr.current.tall ? 0 : 0.02 * vr.current.s, sy: vr.current.tall ? 0.1 : -0.03 });
    const changed = () => {
      const s = stage(); if (!tower.current) { was = { ...s }; return; }
      if (s.mode !== was.mode) { if ((s.mode === "home" || s.mode === "map") && shown.current !== sources[0].slug) void swap.current(sources[0].slug); if (s.mode === "home") { tween.current?.kill(); free.current = false; live.intro = 1; } if (s.mode === "explore") { if (sources.some((x) => x.slug === s.building) && s.building !== shown.current) { was = { ...s }; swap.current(s.building).catch(() => setStage({ failed: true })); return; } fly(floorView(), 2.4); }; if (s.mode === "map") fly(vr.current.map, 2.8); }
      else if (s.mode === "explore" && (s.level !== was.level || s.suite !== was.suite)) fly(floorView(), s.level === null || was.level === null ? 2.5 : 1.5);
      else if (s.mode === "explore" && s.spread !== was.spread && s.level === null) fly(outside(), 1.6);
      else if (s.mode === "map" && s.tower !== was.tower) { const p = s.tower && city.current?.tops[s.tower]; fly(p ? near(p) : vr.current.map, 2.4); }
      if (s.level !== was.level || s.spread !== was.spread) gl.shadowMap.needsUpdate = true;
      was = { ...s }; invalidate();
    };
    arrive.current = () => { const s = stage(), p = s.mode === "map" && s.tower ? city.current?.tops[s.tower] : null; tween.current?.kill(); Object.assign(cam.current, s.mode === "map" ? (p ? near(p) : vr.current.map) : floorView()); was = { ...s }; };
    /** One building model at a time; the others stand as massing or a marker in the city. */
    swap.current = async (slug) => {
      const t = await sourceOf(slug)!.load(), s = stage(), wants = s.mode === "explore" ? s.building : sources[0].slug; if (wants !== slug || !city.current) { t.dispose(); return; }
      if (tower.current) { scene.remove(tower.current.group); tower.current.dispose(); } city.current.yield(shown.current, false); city.current.yield(slug, true); tower.current = t; shown.current = slug; scene.add(t.group); gl.shadowMap.needsUpdate = true;
      if (s.mode === "explore") { arrive.current(); free.current = true; } invalidate();
    };
    const off = onStage(changed); live.wake = invalidate;
    live.nudge = ({ az = 0, pol = 0, zoom = 1 }) => { const u = user.current; gsap.to(u, { az: u.az + az, pol: u.pol + pol, zoom: clamp(u.zoom * zoom, 0.45, 1.8), duration: still ? 0 : 0.7, ease: "power2.out", onUpdate: invalidate }); };
    live.home = () => { const s = stage(); fly(s.mode === "map" ? vr.current.map : floorView(), 1.4, "power2.inOut"); };
    if (free.current) { const s = stage(); fly(s.mode === "map" ? vr.current.map : floorView(), 0.6); } // the window changed shape
    return () => { off(); };
  }, [V, invalidate, gl, still]);

  /* ---------- hands on the model ---------- */
  useEffect(() => {
    const el = gl.domElement, ray = new Raycaster(), at = new Vector2(), pts = new Map<number, { x: number; y: number }>(); let sum = 0, pinch = 0, last = { x: 0, y: 0 };
    const cast = (e: PointerEvent) => {
      const b = el.getBoundingClientRect(), s = stage(), t = tower.current; if (!t) return null;
      at.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(at, camera);
      if (s.mode === "map" && city.current) { let best: string | null = null, near = 46; for (const [slug, p] of Object.entries(city.current.tops)) for (const f of [1, 0.6, 0.2]) { const q = p.clone().setY(p.y * f).project(camera), d = Math.hypot(((q.x + 1) / 2) * b.width - (e.clientX - b.left), ((1 - q.y) / 2) * b.height - (e.clientY - b.top)); if (d < near) { near = d; best = slug; } } return { tower: best }; }
      if (s.mode !== "explore") return null;
      if (s.level === null) { const h = ray.intersectObjects(t.levels.map((l) => l.hit), false)[0]; return { level: h ? (h.object.userData.level as number) : null }; }
      const o = t.group.worldToLocal(ray.ray.origin.clone()), d = ray.ray.direction.clone().transformDirection(t.group.matrixWorld.clone().invert()), k = (t.levels[s.level].y + 0.5 - o.y) / d.y; if (k < 0) return { suite: null };
      const x = o.x + d.x * k, z = o.z + d.z * k; return { suite: t.planOf(s.level)?.suites.find((r) => inside(r.poly, x, z))?.id ?? null };
    };
    const down = (e: PointerEvent) => { if (stage().mode === "home") return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); el.setPointerCapture(e.pointerId); sum = pts.size > 1 ? 99 : 0; last = { x: e.clientX, y: e.clientY }; user.current.held = true; pinch = 0; };
    const move = (e: PointerEvent) => {
      const s = stage(); if (s.mode === "home") return; const p = pts.get(e.pointerId), u = user.current;
      if (!p) { if (e.pointerType === "mouse") { const h = cast(e); el.style.cursor = h && (h.level ?? h.suite ?? h.tower) !== null && (h.level ?? h.suite ?? h.tower) !== undefined ? "pointer" : "grab"; if (h && "level" in h) setStage({ hover: h.level ?? null }); if (h && "suite" in h) setStage({ suiteHover: h.suite ?? null }); } return; }
      p.x = e.clientX; p.y = e.clientY;
      if (pts.size === 2) { const [a, b] = [...pts.values()], l = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) u.zoom = clamp(u.zoom * (pinch / l), 0.45, 1.8); pinch = l; invalidate(); return; }
      const dx = e.clientX - last.x, dy = e.clientY - last.y; sum += Math.abs(dx) + Math.abs(dy); last = { x: e.clientX, y: e.clientY };
      if (sum > 6) { el.style.cursor = "grabbing"; u.vaz = -dx * 0.0052; u.vpol = -dy * 0.0034; u.az += u.vaz; u.pol += u.vpol; if (s.hover !== null) setStage({ hover: null }); invalidate(); }
    };
    const up = (e: PointerEvent) => {
      if (!pts.delete(e.pointerId)) return; if (pts.size) { const r = [...pts.values()][0]; last = { ...r }; return; } user.current.held = false; el.style.cursor = "grab";
      if (sum > 6 || e.type === "pointercancel") { invalidate(); return; } const h = cast(e); if (!h) return;
      if ("level" in h && h.level !== null && h.level !== undefined) setStage({ level: h.level, hover: null, suite: null });
      if ("suite" in h) setStage({ suite: h.suite === stage().suite ? null : h.suite ?? null }); if ("tower" in h) setStage({ tower: h.tower ?? null });
    };
    const wheel = (e: WheelEvent) => { if (stage().mode === "home") return; e.preventDefault(); user.current.zoom = clamp(user.current.zoom * Math.exp(clamp(e.deltaY, -80, 80) * 0.0016), 0.45, 1.8); invalidate(); };
    const leave = () => setStage({ hover: null, suiteHover: null });
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("pointerleave", leave); el.addEventListener("wheel", wheel, { passive: false });
    return () => { el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("pointerleave", leave); el.removeEventListener("wheel", wheel); };
  }, [gl, camera, invalidate]);

  /* ---------- every frame ---------- */
  const pace = useRef({ slow: 0, n: 0, dpr: Math.min(window.devicePixelRatio, V.tall ? 1.75 : 2) }), p3 = useMemo(() => new Vector3(), []), tg = useMemo(() => new Vector3(), []);
  useFrame((_, raw) => {
    const t = tower.current, s = stage(); if (!t || !city.current) return; const dt = Math.min(raw, 0.05), c = cam.current, u = user.current; let busy = false;
    if (s.mode === "off" || (s.mode === "home" && !live.seen)) return;

    if (s.mode === "home" && !free.current) { // hero → the building opens → the whole city, by scrolling
      scroll.current += (live.scroll - scroll.current) * (still ? 1 : 1 - Math.exp(-5 * dt)); if (Math.abs(live.scroll - scroll.current) > 0.0004) busy = true; else scroll.current = live.scroll;
      const q = scroll.current, h = q < 0.5 ? lerp(V.hero, V.open, smooth(clamp((q - 0.06) / 0.34))) : lerp(V.open, V.all, smooth(clamp((q - 0.6) / 0.34)));
      const goal = live.intro < 1 ? lerp(V.start, h, live.intro) : h;
      if (live.intro < 1) { Object.assign(c, goal); c.az += (1 - live.intro) * live.intro * 1.1; } else { const k = still ? 1 : 1 - Math.exp(-7 * dt); for (const key of Object.keys(goal) as (keyof View)[]) { const g = key === "az" ? goal.az + Math.round((c.az - goal.az) / (2 * Math.PI)) * 2 * Math.PI : goal[key]; const n = c[key] + (g - c[key]) * k; if (Math.abs(n - g) > 1e-4 * Math.max(1, Math.abs(g))) busy = true; c[key] = n; } }
      const open = smooth(clamp((q - 0.12) / 0.26)) * (1 - smooth(clamp((q - 0.56) / 0.16))); spread.current = open;
    } else { const goal = s.mode === "explore" && s.spread && s.level === null ? 0.8 : 0, n = goal + (spread.current - goal) * Math.exp(-4 * dt); if (Math.abs(n - goal) > 0.002) busy = true; spread.current = still ? goal : n; }

    if (!u.held && (Math.abs(u.vaz) > 1e-4 || Math.abs(u.vpol) > 1e-4)) { u.az += u.vaz; u.pol += u.vpol; const f = Math.exp(-4.5 * dt); u.vaz *= f; u.vpol *= f; busy = !still; if (still) u.vaz = u.vpol = 0; }
    const lo = s.level !== null ? 4 * D : s.mode === "map" ? 12 * D : 25 * D, hi = s.level !== null ? 74 * D : s.mode === "map" ? 80 * D : 87.5 * D; u.pol = clamp(c.pol + u.pol, lo, Math.max(hi, c.pol)) - c.pol;

    if (t.update(dt, { hover: s.mode === "explore" ? s.hover : null, level: s.mode === "explore" ? s.level : null, spread: spread.current, suite: s.suite, suiteHover: s.suiteHover, still })) { busy = true; gl.shadowMap.needsUpdate = true; } else if (busy && spread.current > 0) gl.shadowMap.needsUpdate = true;
    if (city.current.clear(c.x, c.z, c.az + u.az, s.mode === "explore" || (s.mode === "home" && scroll.current < 0.6), dt)) { busy = true; }
    city.current.pins.visible = s.mode === "map" || (s.mode === "home" && scroll.current > 0.62);
    if (G.uHaze.value !== c.haze) G.uHaze.value = c.haze;

    const want = live.intro < 1 && s.mode === "home" ? DAWN + (s.hour - DAWN) * smooth(live.intro) : s.hour;
    if (rig.target !== want) { rig.target = still || live.intro < 1 ? want : rig.target + (want - rig.target) * (1 - Math.exp(-3.2 * dt)); if (Math.abs(rig.target - want) < 0.01) rig.target = want; busy = true; }
    if (Math.abs(rig.hour - rig.target) > 0.02 && (performance.now() - rig.last > 45 || rig.target === want)) { rig.last = performance.now(); light(rig.target); } else if (rig.hour !== rig.target) busy = true;

    const az = c.az + u.az, pol = c.pol + u.pol, d = c.d * u.zoom, y = c.y; tg.set(c.x, y, c.z);
    camera.position.set(c.x + Math.sin(az) * Math.sin(pol) * d, Math.max(3, y + Math.cos(pol) * d), c.z + Math.cos(az) * Math.sin(pol) * d); camera.lookAt(tg);
    const pc = camera as PerspectiveCamera; pc.near = clamp(d * 0.05, 1, 60); pc.far = 14000; pc.setViewOffset(size.width, size.height, Math.round(size.width * c.sx), Math.round(size.height * c.sy), size.width, size.height); pc.updateProjectionMatrix(); pc.updateMatrixWorld();
    (scene.fog as FogExp2).density = c.fog;

    if (Math.abs(rig.reach - c.reach) > c.reach * 0.02 || Math.hypot(rig.at.position.x - c.x, rig.at.position.z - c.z) > c.reach * 0.04) { // sunlight covers what the camera looks at
      rig.reach = c.reach; const o = rig.sun.shadow.camera; o.left = o.bottom = -c.reach; o.right = o.top = c.reach; o.near = 10; o.far = c.reach * 6 + 900; o.updateProjectionMatrix(); rig.sun.shadow.normalBias = c.reach / 420; gl.shadowMap.needsUpdate = true;
    }
    rig.at.position.set(c.x, s.level !== null ? y : 0, c.z); rig.at.updateMatrixWorld(); rig.sun.position.copy(rig.at.position).addScaledVector(look.current.dir, c.reach * 3 + 420);

    for (const g of tags) {
      let ok = true;
      if (g.kind === "tower") { p3.copy(city.current.tops[g.id]); } else { const i = g.kind === "level" ? Number(g.id) : s.level; if (i === null || !t.levels[i]) ok = false; else { t.pointOf(i, g.kind === "suite" ? g.id : undefined, p3); t.group.localToWorld(p3); } }
      if (ok) { p3.project(camera); ok = p3.z < 1 && Math.abs(p3.x) < 1.1 && Math.abs(p3.y) < 1.1 && !(g.kind === "suite" && !V.tall && ((p3.x * V.s + 1) / 2) * size.width < Math.min(400, size.width * 0.32) + size.width * 0.045 + 24); /* not behind the panel */ } g.el.style.visibility = ok ? "visible" : "hidden";
      if (ok) g.el.style.transform = `translate3d(${(((p3.x + 1) / 2) * size.width).toFixed(1)}px, ${(((1 - p3.y) / 2) * size.height).toFixed(1)}px, 0)`;
    }
    // Slower devices get fewer pixels before they get fewer frames.
    if (raw < 0.4) { const w = pace.current; w.slow += raw > 0.03 ? 1 : raw < 0.02 ? -0.5 : 0; w.slow = Math.max(0, w.slow); if (++w.n > 20 && w.slow > 14 && w.dpr > 0.8) { w.dpr = Math.max(0.8, w.dpr * 0.8); w.slow = 0; w.n = 0; setDpr(w.dpr); } }
    if (busy || live.intro < 1) invalidate();
  });
  return null;
}

export default function Stage({ rtl, still }: { rtl: boolean; still: boolean }) {
  return (
    <Canvas frameloop="demand" shadows={{ type: PCFShadowMap }} dpr={[1, 2]} camera={{ fov: 24, near: 5, far: 14000 }} events={undefined}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: NeutralToneMapping, toneMappingExposure: 1.02 }}
      onCreated={({ gl }) => { gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); setStage({ failed: true }); }); }} style={{ touchAction: "none" }}>
      <Director rtl={rtl} still={still} />
    </Canvas>
  );
}
