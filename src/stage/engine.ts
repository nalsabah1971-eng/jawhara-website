import { BufferAttribute, BufferGeometry, CanvasTexture, CustomBlending, DataTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, Mesh, NoColorSpace, OneFactor, OneMinusSrcAlphaFactor, PerspectiveCamera, PlaneGeometry, RedFormat, RepeatWrapping, Scene, ShaderMaterial, Texture, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget } from "three";
import { boxes, onAsk, played, seen, wanted, type Want } from "./bus";
import { figures, N } from "./towers";
import { LEN, mix, nameAt, place, S, shot, TAN, viewOf, type Shot, type View } from "./shots";
import { nameFrag, nameVert, towerFrag, towerVert, worldFrag, worldVert } from "./shaders";

export interface Options { canvas: HTMLCanvasElement; base: string; rtl: boolean; names: string[]; font: string; reduced: boolean; first: () => void; fail: () => void }
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 4), io = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };

/** The photograph folded along the corners of its building, so that from where it was taken it looks exactly as taken. */
function relief(ratio: number, folds: Array<[number, number, number]>) {
  const pos: number[] = [], uv: number[] = [], face: number[] = [], idx: number[] = [], ROWS = 14, COLS = 4, D = 2.1, EYE = 0.05;
  for (let s = 0; s < folds.length - 1; s++) {
    const [at, ab, az] = folds[s], [bt, bb, bz] = folds[s + 1], w = ((bt - at + bb - ab) / 2) * ratio, l = Math.hypot(w, bz - az), nx = -(bz - az) / l, nz = w / l, base = pos.length / 3;
    for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) {
      const v = r / ROWS, k = c / COLS, u = (ab + (at - ab) * v) * (1 - k) + (bb + (bt - bb) * v) * k, z = az + (bz - az) * k, m = (D - z) / D;
      pos.push((u - 0.5) * ratio * m, EYE + (v - EYE) * m, z); uv.push(u, v); face.push(nx, 0, nz);
      if (r < ROWS && c < COLS) { const i = base + r * (COLS + 1) + c; idx.push(i, i + 1, i + COLS + 2, i, i + COLS + 2, i + COLS + 1); }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2)); g.setAttribute("face", new BufferAttribute(new Float32Array(face), 3)); g.setIndex(idx);
  return g;
}

/** Soft noise, the same for everyone. */
function noise() {
  const n = 256, a = new Float32Array(n * n); let seed = 20261;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (const [cells, amp] of [[8, 0.5], [16, 0.27], [32, 0.15], [128, 0.08]]) {
    const g = Array.from({ length: cells * cells }, rnd), q = n / cells;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const fx = x / q, fy = y / q, ix = fx | 0, iy = fy | 0, sx = io(fx - ix), sy = io(fy - iy), G = (i: number, j: number) => g[(j % cells) * cells + (i % cells)];
      a[y * n + x] += amp * ((G(ix, iy) * (1 - sx) + G(ix + 1, iy) * sx) * (1 - sy) + (G(ix, iy + 1) * (1 - sx) + G(ix + 1, iy + 1) * sx) * sy);
    }
  }
  const t = new DataTexture(Uint8Array.from(a, (v) => v * 255), n, n, RedFormat);
  t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
const plain = <T extends Texture>(t: T) => { t.colorSpace = NoColorSpace; t.premultiplyAlpha = true; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; return t; };

export class Engine {
  private r: WebGLRenderer; private scene = new Scene(); private cam = new PerspectiveCamera(35, 1, 0.01, 60); private back = new Scene();
  private mirror: WebGLRenderTarget; private world: ShaderMaterial; private towers: Mesh<BufferGeometry, ShaderMaterial>[] = []; private names: Mesh<PlaneGeometry, ShaderMaterial>[] = [];
  private v: View = { aspect: 1, rtl: false, tall: false }; private cur: Shot = new Float32Array(LEN); private goal: Shot = new Float32Array(LEN); private tmp: Shot = new Float32Array(LEN);
  private raf = 0; private last = 0; private clock = 40; private w = 0; private h = 0; private dpr = 1; private slow = 0; private frames = 0; private off: () => void; private dead = false; private dirty = true;
  private hand = { x: 0, y: 0, tx: 0, ty: 0 }; private intro = -1; private started = false; private pace = 7; private box = new Float32Array(N * 4); private sky = "";
  private near = 0; private born = 0; private shown = false; private queue: Array<() => void> = [];

  constructor(private o: Options) {
    this.r = new WebGLRenderer({ canvas: o.canvas, antialias: false, alpha: false, powerPreference: "high-performance", depth: false, stencil: false });
    this.r.outputColorSpace = LinearSRGBColorSpace; this.r.autoClear = false; this.r.setClearColor(0, 0);
    const nz = noise();
    this.mirror = new WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter });
    const v2 = () => ({ value: new Vector2() }), v3 = () => ({ value: new Vector3() }), f = (value = 0) => ({ value });
    const common = { uNoise: { value: nz }, uTime: f(), uC0: v3(), uC1: v3(), uC2: v3(), uGlow: v3(), uInk: v3(), uTint: v3(), uLight: v3(), uCamera: v3(), uFlip: f(1), uShade: f(), uLamps: f(), uFill: f(), uMist: f(1) };
    this.world = new ShaderMaterial({ vertexShader: worldVert, fragmentShader: worldFrag, depthTest: false, depthWrite: false, uniforms: { ...common, uRes: v2(), uHor: f(), uCalm: f(), uPr: f(), uCam: f(), uPan: f(), uPearl: v2(), uMirror: { value: this.mirror.texture } } });
    const full = new BufferGeometry(); full.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); full.setAttribute("uv", new BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
    const bg = new Mesh(full, this.world); bg.frustumCulled = false; this.back.add(bg);
    const over = { transparent: true, depthTest: false, depthWrite: false, side: DoubleSide, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor } as const;
    figures.forEach((g) => {
      const m = new Mesh(relief(g.ratio, g.folds), new ShaderMaterial({ ...over, vertexShader: towerVert, fragmentShader: towerFrag, uniforms: { ...common, uMap: { value: null }, uTexel: v2(), uAt: v3(), uDrawn: f(), uBuilt: f(), uHaze: f(), uLamp: f(g.lamps ?? 0) } }));
      m.frustumCulled = false; m.visible = false; this.towers.push(m); this.scene.add(m);
      const t = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ ...over, vertexShader: nameVert, fragmentShader: nameFrag, uniforms: { ...common, uMap: { value: null }, uOn: f() } }));
      t.frustumCulled = false; t.visible = false; this.names.push(t); this.scene.add(t);
    });
    if (import.meta.env.DEV) (window as unknown as { stage: Engine }).stage = this;
    this.size();
    this.off = onAsk((w) => this.follow(w));
    addEventListener("resize", this.onSize); addEventListener("pointermove", this.onHand, { passive: true }); document.addEventListener("visibilitychange", this.wake);
    o.canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (!this.dead) { this.stop(); o.fail(); } });
    void this.load();
  }

  /* ---------- pictures ---------- */
  private async image(src: string) { const i = new Image(); i.decoding = "async"; i.src = src; await i.decode(); return i; }
  private put(i: number, im: HTMLImageElement) {
    const m = this.towers[i], u = m.material.uniforms, t = plain(new Texture(im)); t.anisotropy = 4; t.needsUpdate = true; (u.uMap.value as Texture | null)?.dispose(); u.uMap.value = t; u.uTexel.value.set(0.7 / im.naturalWidth, 0.7 / im.naturalHeight); m.visible = true; this.dirty = true;
  }
  private async load() {
    try { await Promise.all(figures.map(async (f, i) => { const im = await this.image(`${this.o.base}stage/${f.slug}-1024.webp`); if (!this.dead) this.put(i, im); })); }
    catch { if (!this.dead) { this.stop(); this.o.fail(); } return; }
    if (this.dead) return;
    this.started = true; this.follow(wanted(), true); this.wake();
    // The large pictures follow one by one, the one being looked at first.
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    await new Promise((r) => setTimeout(r, played.intro ? 400 : 4600));
    const left = figures.map((_, i) => i);
    while (left.length && !this.dead) {
      left.sort((a, b) => Math.abs(a - this.near) - Math.abs(b - this.near)); const i = left.shift()!;
      try { const im = await this.image(`${this.o.base}stage/${figures[i].slug}-2048.webp`); this.queue.push(() => this.put(i, im)); this.dirty = true; } catch { /* the smaller one stays */ }
      await new Promise((r) => setTimeout(r, 160));
    }
  }
  private name(i: number) {
    const m = this.names[i]; if (m.userData.asked) return; m.userData.asked = true;
    const text = this.o.names[i], px = 300, font = `300 ${px}px ${this.o.font}`;
    void document.fonts.load(font, text).then(() => {
      if (this.dead) return;
      const c = document.createElement("canvas"), x = c.getContext("2d")!; x.font = font; const k = x.measureText(text), pad = 24, up = k.actualBoundingBoxAscent, dn = this.o.rtl ? k.actualBoundingBoxDescent : Math.min(k.actualBoundingBoxDescent, 8);
      const W = k.actualBoundingBoxLeft + k.actualBoundingBoxRight, s = Math.min(1, 2000 / W); c.width = Math.ceil((W + pad * 2) * s); c.height = Math.ceil((up + dn + pad) * s);
      x.scale(s, s); x.font = font; x.fillStyle = "#fff"; x.fillText(text, pad + k.actualBoundingBoxLeft, up + pad);
      const t = plain(new CanvasTexture(c)); t.anisotropy = 4; m.material.uniforms.uMap.value = t; m.userData.ratio = c.width / c.height; this.dirty = true;
    });
  }

  /* ---------- asking ---------- */
  private aim(w: Want, out: Shot) { const a = shot(w.from, this.v); if (w.to && w.t) mix(out, a, shot(w.to, this.v), w.t); else out.set(a); return out; }
  private follow(w: Want | null, now = false) {
    if (!this.started) return;
    if (!w || !seen()) { cancelAnimationFrame(this.raf); this.raf = 0; if (!w) this.shown = false; return; }
    const was = this.shown; this.shown = true; this.aim(w, this.goal); this.pace = w.pace === "quick" ? 9 : 2.7;
    if (this.intro >= 0 && (w.to || w.from.shot !== "sky")) this.intro = -1; // the visitor has moved on
    if (now || !was) {
      this.cur.set(this.goal);
      if (!played.intro && !this.o.reduced && w.from.shot === "sky" && !w.t) { this.intro = 0; this.cur.set(shot({ shot: "before" }, this.v)); }
      else if (now && !this.o.reduced) for (let i = 0; i < N; i++) this.cur[S.drawn + i] = this.cur[S.built + i] = 0; // any other first page draws its towers as it opens
      played.intro = true;
    }
    this.dirty = true; this.wake();
  }
  /** Before dawn, the drawing, the pearl, the light, the city. Five seconds. */
  private open(t: number) {
    const a = shot({ shot: "before" }, this.v), b = this.goal, c = this.cur, cam = ease(t / 5.2), dawn = io((t - 1.15) / 2.7), sun = ease((t - 0.7) / 3.9);
    const red = this.tmp; red.set(shot({ shot: "sky", hour: "red" }, this.v));
    if (dawn < 0.45) mix(c, a, red, io(dawn / 0.45)); else mix(c, red, b, io((dawn - 0.45) / 0.55)); // black, red, sand
    for (const k of [S.x, S.y, S.z, S.hor]) c[k] = a[k] + (b[k] - a[k]) * cam;
    for (const k of [S.px, S.py, S.pr]) c[k] = a[k] + (b[k] - a[k]) * sun;
    for (let i = 0; i < N; i++) {
      const d = Math.abs(place(i, this.v)[0]) * (this.v.tall ? 1.6 : 0.7);
      c[S.drawn + i] = ease((t - d * 0.35) / 1.7); c[S.built + i] = b[S.built + i] * io((t - 1.35 - d * 0.75) / 2.1); c[S.haze + i] = b[S.haze + i];
    }
    if (t > 5.4) { this.intro = -1; c.set(b); }
  }

  /* ---------- drawing ---------- */
  private wake = () => { if (!this.raf && !this.dead && this.started && wanted() && seen() && !document.hidden) { this.last = 0; this.raf = requestAnimationFrame(this.frame); } };
  private frame = (now: number) => {
    this.raf = 0; if (this.dead || document.hidden || !wanted() || !seen()) return;
    const real = this.last ? now - this.last : 16, dt = Math.min(real / 1000, 0.12); this.last = now;
    this.raf = requestAnimationFrame(this.frame);
    this.queue.shift()?.();
    if (this.o.reduced) { this.cur.set(this.goal); if (!this.dirty) return; }
    else {
      this.clock += dt;
      if (this.intro >= 0) { this.intro += Math.min(real / 1000, 0.3); this.open(this.intro); }
      else { const k = 1 - Math.exp(-dt * this.pace); for (let i = 0; i < LEN; i++) this.cur[i] += (this.goal[i] - this.cur[i]) * k; }
      const q = 1 - Math.exp(-dt * 3); this.hand.x += (this.hand.tx - this.hand.x) * q; this.hand.y += (this.hand.ty - this.hand.y) * q;
      // A machine that cannot keep up gets fewer pixels, never fewer frames.
      if (++this.frames > 4 && this.frames < 19 && (this.born += Math.min(real, 500)) > 14 * 130) { this.stop(); this.o.fail(); return; } // no graphics chip: the still picture is better
      if (this.frames > 40) { this.slow = this.slow * 0.94 + real * 0.06; if (this.slow > 27 && this.dpr > 1) { this.dpr = Math.max(1, this.dpr * 0.8); this.slow = 16; this.frames = 0; this.size(true); } }
    }
    this.dirty = false; this.draw();
  };
  private draw() {
    const c = this.cur, a = this.v.aspect, cam = this.cam, sway = this.hand.x * 0.085 * Math.min(1, c[S.z] / 2);
    const cx = c[S.x] + sway, cz = c[S.z], cy = c[S.y] * (1 + this.hand.y * 0.25);
    const p = cam.projectionMatrix.elements; p.fill(0); p[0] = 1 / (TAN * a); p[5] = 1 / TAN; p[8] = -(p[0] * sway) / cz; p[9] = -c[S.hor]; p[10] = -1; p[11] = -1; p[14] = -0.02;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.position.set(cx, cy, cz); cam.updateMatrixWorld();
    const u = this.world.uniforms, px = c[S.px] + this.hand.x * 0.13, py = c[S.py] - this.hand.y * 0.05;
    u.uTime.value = this.clock; u.uRes.value.set(this.w, this.h); u.uHor.value = c[S.hor]; u.uCalm.value = c[S.calm]; u.uPearl.value.set(px, py); u.uPr.value = c[S.pr]; u.uCam.value = cy / TAN; u.uPan.value = cx * 0.5;
    for (const [k, i] of [["uC0", S.c0], ["uC1", S.c1], ["uC2", S.c2], ["uGlow", S.glow], ["uInk", S.ink], ["uTint", S.tint]] as const) u[k]?.value.set(c[i], c[i + 1], c[i + 2]);
    const co = this.towers[0].material.uniforms;
    co.uInk.value.set(c[S.ink], c[S.ink + 1], c[S.ink + 2]); co.uTint.value.set(c[S.tint], c[S.tint + 1], c[S.tint + 2]);
    co.uCamera.value.set(cx, cy, cz); co.uLight.value.set(cx + px * TAN * cz * 1.5, 0.05 + py * TAN * cz * 1.5, 1.5); // the pearl lights the faces from the front quarter, as the sun did when they were photographed
    co.uShade.value = c[S.shade]; co.uLamps.value = c[S.lamps]; co.uFill.value = c[S.fill]; co.uMist.value = c[S.mist];
    figures.forEach((f, i) => {
      const [x, z, h] = place(i, this.v), m = this.towers[i], q = m.material.uniforms, D = cz - z;
      q.uAt.value.set(x, z, h); q.uDrawn.value = c[S.drawn + i]; q.uBuilt.value = c[S.built + i]; q.uHaze.value = clamp(c[S.haze + i], 0, 0.94); m.renderOrder = z * 10 + 100;
      m.visible = !!q.uMap.value && D > 0.12 && c[S.drawn + i] > 0.002;
      const n = this.names[i], on = c[S.name + i]; if (on > 0.02) this.name(i);
      n.visible = on > 0.01 && !!n.userData.ratio;
      if (n.visible) { const [nx, ny, nz, nw, nh] = nameAt(i, this.v), high = Math.min(nw / n.userData.ratio, nh), wide = high * n.userData.ratio; n.scale.set(wide, high, 1); n.position.set(nx - (this.v.tall ? 0 : (nw - wide) / 2) * (this.v.rtl ? -1 : 1), ny + high / 2, nz); n.renderOrder = z * 10 + 99.5; n.material.uniforms.uOn.value = on; n.updateMatrixWorld(); }
      const s = 1 / (TAN * D), X = ((x - cx) * s) / a - p[8], w = (f.ratio * h * s) / a, B = c[S.hor] - cy * s, T = B + h * s;
      this.box.set([((X - w / 2 + 1) / 2) * this.w, ((1 - T) / 2) * this.h, (w / 2) * this.w, ((T - B) / 2) * this.h], i * 4);
      if (c[S.haze + i] < 0.05 && D < 2.6) this.near = i;
    });
    const r = this.r; u.uFlip.value = -1; r.setRenderTarget(this.mirror); r.clear(); r.render(this.scene, cam); u.uFlip.value = 1; r.setRenderTarget(null); r.render(this.back, cam); r.render(this.scene, cam);
    boxes(this.box);
    const l = c[S.c0] * 0.3 + c[S.c0 + 1] * 0.59 + c[S.c0 + 2] * 0.11, w = c[S.c2] * 0.3 + c[S.c2 + 1] * 0.59 + c[S.c2 + 2] * 0.11, tone = (l < 0.42 ? "dark" : "light") + (w < 0.5 ? " deep" : "");
    if (tone !== this.sky) { this.sky = tone; document.documentElement.dataset.sky = tone; }
    if (this.o.first) { this.o.first(); this.o.first = null as never; }
  }

  /* ---------- the window and the hand ---------- */
  private onSize = () => { if (innerWidth === this.w && Math.abs(this.o.canvas.clientHeight - this.h) < 1) return; this.size(); const w = wanted(); if (w) this.aim(w, this.goal); if (this.intro < 0) this.cur.set(this.goal); this.wake(); };
  private size(keep = false) {
    this.w = this.o.canvas.clientWidth || innerWidth; this.h = this.o.canvas.clientHeight || innerHeight; this.v = viewOf(this.w, this.h, this.o.rtl);
    if (!keep) this.dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (this.w * this.h)));
    this.r.setPixelRatio(this.dpr); this.r.setSize(this.w, this.h, false); this.mirror.setSize(Math.round(this.w * this.dpr * 0.6), Math.round(this.h * this.dpr * 0.6)); this.dirty = true;
  }
  private onHand = (e: PointerEvent) => { if (this.o.reduced) return; if (e.pointerType === "touch" && !e.isPrimary) return; this.hand.tx = (e.clientX / this.w) * 2 - 1; this.hand.ty = (e.clientY / this.h) * 2 - 1; };
  private stop() { this.dead = true; cancelAnimationFrame(this.raf); this.off(); removeEventListener("resize", this.onSize); removeEventListener("pointermove", this.onHand); document.removeEventListener("visibilitychange", this.wake); }
  destroy() { this.stop(); this.towers.forEach((m) => { m.geometry.dispose(); (m.material.uniforms.uMap.value as Texture | null)?.dispose(); m.material.dispose(); }); this.names.forEach((m) => { m.geometry.dispose(); (m.material.uniforms.uMap.value as Texture | null)?.dispose(); m.material.dispose(); }); this.mirror.dispose(); this.r.dispose(); }
}
