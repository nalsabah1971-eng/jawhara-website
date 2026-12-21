import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * A photograph seen through reeded (fluted) curtain-wall glass.
 * `clear` 0 → fully fluted, 1 → clear. The pointer leaves a moving band of refraction.
 * The DOM <img> underneath stays in place: if WebGL is unavailable nothing is lost.
 */
const frag = /* glsl */ `
  precision highp float;
  uniform sampler2D uTex; uniform vec2 uPlane; uniform vec2 uImage; uniform vec2 uFocus;
  uniform float uClear; uniform vec2 uMouse; uniform float uHover; uniform float uRibs;
  varying vec2 vUv;
  vec2 cover(vec2 uv) {
    float rp = uPlane.x / uPlane.y, ri = uImage.x / uImage.y;
    vec2 s = rp > ri ? vec2(1.0, ri / rp) : vec2(rp / ri, 1.0);
    return (uv - 0.5) * s + mix(vec2(0.5), uFocus, 1.0 - s);
  }
  void main() {
    float cell = fract(vUv.x * uRibs) - 0.5;
    float near = 1.0 - smoothstep(0.0, 0.34, abs(vUv.x - uMouse.x)) * 1.0;
    near *= 1.0 - smoothstep(0.1, 0.75, abs(vUv.y - uMouse.y));
    float amt = clamp((1.0 - uClear) + near * uHover * 0.55, 0.0, 1.0);
    vec2 uv = vUv;
    uv.x += cell / uRibs * 1.9 * amt;
    uv.y += (1.0 - uClear) * 0.03 * cell;
    vec2 c = cover(uv);
    float split = 0.0025 * amt;
    vec3 col = vec3(texture2D(uTex, c + vec2(split, 0.0)).r, texture2D(uTex, c).g, texture2D(uTex, c - vec2(split, 0.0)).b);
    float edge = smoothstep(0.38, 0.5, abs(cell));
    col *= 1.0 - amt * 0.22 * edge;
    col += amt * 0.05 * smoothstep(0.2, 0.0, abs(cell + 0.18));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }`;
const vert = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export interface GlassState { clear: number }

function Plane({ src, focus, state, ribs, onReady }: { src: string; focus: [number, number]; state: GlassState; ribs: number; onReady: () => void }) {
  const { size, gl, invalidate } = useThree();
  const mouse = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, hover: 0, thover: 0 });
  const material = useMemo(() => new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, depthTest: false, depthWrite: false, uniforms: {
    uTex: { value: null as THREE.Texture | null }, uPlane: { value: new THREE.Vector2(1, 1) }, uImage: { value: new THREE.Vector2(1, 1) },
    uFocus: { value: new THREE.Vector2(focus[0], 1 - focus[1]) }, uClear: { value: 0 }, uMouse: { value: new THREE.Vector2(0.5, 0.5) }, uHover: { value: 0 }, uRibs: { value: ribs },
  } }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const uniforms = material.uniforms;
  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    let alive = true;
    new THREE.TextureLoader().load(src, (tex) => {
      if (!alive) { tex.dispose(); return; }
      tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
      uniforms.uTex.value = tex; material.uniformsNeedUpdate = true;
      uniforms.uImage.value.set(tex.image.width, tex.image.height);
      invalidate(); onReady();
    });
    return () => { alive = false; uniforms.uTex.value?.dispose(); };
  }, [src]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = gl.domElement;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.current.tx = (e.clientX - r.left) / r.width; mouse.current.ty = 1 - (e.clientY - r.top) / r.height; mouse.current.thover = 1;
    };
    const leave = () => { mouse.current.thover = 0; };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [gl]);

  useFrame(() => {
    const m = mouse.current;
    m.x += (m.tx - m.x) * 0.08; m.y += (m.ty - m.y) * 0.08; m.hover += (m.thover - m.hover) * 0.06;
    uniforms.uMouse.value.set(m.x, m.y); uniforms.uHover.value = m.hover; uniforms.uClear.value = state.clear;
    uniforms.uPlane.value.set(size.width, size.height);
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function GlassImage({ src, focus, state, ribs = 16 }: { src: string; focus: [number, number]; state: GlassState; ribs?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!wrap.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} className={`glass ${ready ? "is-ready" : ""}`} aria-hidden="true">
      <Boundary>
        <Canvas frameloop={visible ? "always" : "never"} dpr={[1, 1.75]} gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }} fallback={null}>
          <Plane src={src} focus={focus} state={state} ribs={ribs} onReady={() => setReady(true)} />
        </Canvas>
      </Boundary>
    </div>
  );
}
