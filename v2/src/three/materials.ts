import { BackSide, Color, DoubleSide, FrontSide, MeshStandardMaterial, ShaderChunk, ShaderMaterial, Vector3, type IUniform, type Material, type Texture } from "three";

// Haze is light, so it is mixed in before tone mapping; three.js does it afterwards (and passes the colour already encoded for the screen), which leaves a hard line at the horizon.
if (!ShaderChunk.opaque_fragment.includes("fogDensity")) {
  ShaderChunk.opaque_fragment += "\n#ifdef USE_FOG\n gl_FragColor.rgb = mix(gl_FragColor.rgb, sRGBTransferEOTF(vec4(fogColor, 1.0)).rgb, 1.0-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth));\n#endif\n";
  ShaderChunk.fog_fragment = "";
}

/** Uniforms every surface shares. */
export const G = {
  uNight: { value: 0 } as IUniform<number>,
  uLamp: { value: new Color("#ffb055") } as IUniform<Color>,
  uHaze: { value: 0 } as IUniform<number>,
  uHazeColor: { value: new Color("#dfe0da") } as IUniform<Color>,
};
export interface Part { uFade: IUniform<number>; uCut: IUniform<number>; uHi: IUniform<number>; uSeed: IUniform<number>; uGrow: IUniform<number> }
export const part = (seed = 0): Part => ({ uFade: { value: 1 }, uCut: { value: 1e4 }, uHi: { value: 0 }, uSeed: { value: seed }, uGrow: { value: 1 } });

const NOISE = /* glsl */ `
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(0.06711056, 0.00583715)))); }
/* A line at every whole number, w wide each side, that turns into an even tone instead of moiré when it gets too fine. */
float ruled(float x, float w){ float d = max(fwidth(x), 1e-5), f = abs(fract(x+0.5)-0.5); return mix(1.0-smoothstep(w, w+d, f), 2.0*w, smoothstep(0.35, 1.0, d)); }`;

/** A façade drawn in metres: u along the wall, v above the floor, k the kind of wall. */
export function facade(p: Part, o: { glass?: string; panel?: string; band?: string; floor?: number } = {}) {
  const m = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.2, metalness: 0.6, side: DoubleSide });
  const extra = { ...G, ...p, uGlass: { value: new Color(o.glass ?? "#5e98cc") }, uPanel: { value: new Color(o.panel ?? "#7ba6c0") }, uBand: { value: new Color(o.band ?? "#9dbfd2") }, uFloor: { value: o.floor ?? 3.9 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, extra);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 aWall; varying vec3 vWall;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWall = aWall;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vWall; uniform float uNight,uHi,uFade,uCut,uSeed,uFloor; uniform vec3 uLamp,uGlass,uPanel,uBand;${NOISE}`)
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
if (vWall.y > uCut) discard; if (uFade < 0.999 && ign(gl_FragCoord.xy) >= uFade) discard;`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
float u = vWall.x, lv = floor(vWall.y/uFloor + 0.0005), v = vWall.y - lv*uFloor, k = floor(vWall.z+0.5), t = v/uFloor, glassy = 1.0, mull = 0.0; lv += uSeed;
vec2 cell = vec2(floor(u/1.45), floor(t*2.0) + lv*2.0);
float r1 = hash(cell+7.0), room = hash(vec2(floor(u/4.35)+k*31.0, lv+3.0));
if (k < 0.5) { mull = max(ruled(u/1.45, 0.022), ruled(t*2.0, 0.016)); }
else if (k < 1.5) { glassy = smoothstep(0.415, 0.425, t); mull = mix(ruled(u/1.45, 0.012), ruled(u/1.45, 0.022), glassy); }
else if (k < 2.5) { glassy = step(abs(u-7.6), 0.48)*step(0.22, t)*step(t, 0.8); mull = max(ruled(u/1.22, 0.012), ruled(t*3.0, 0.014))*(1.0-glassy); }
else if (k < 3.5) { glassy = 1.0-smoothstep(0.17, 0.18, abs(fract(u/3.4)-0.5)); mull = max(ruled(u/1.7, 0.01), ruled(t*3.0, 0.014)); }
else if (k < 4.5) { glassy = smoothstep(0.24, 0.25, t)*(1.0-smoothstep(0.93, 0.94, t)); mull = max(ruled(u/1.7, 0.02), 0.0); }
else { glassy = 0.0; mull = max(ruled(u/1.22, 0.012), ruled(vWall.y/1.3, 0.014)); }
vec3 wallC = k > 0.5 && k < 1.5 ? uBand : uPanel; if (k > 3.5 && k < 4.5 && vWall.y < uFloor) wallC = vec3(0.055, 0.06, 0.066); wallC *= 0.94+0.1*hash(floor(vec2(u/1.22, vWall.y/1.3))+k);
diffuseColor.rgb = mix(wallC, uGlass*(0.86+0.24*r1), glassy); diffuseColor.rgb = mix(diffuseColor.rgb, glassy > 0.5 ? uPanel*0.5 : wallC*0.8, mull*0.85);
roughnessFactor = mix(0.42, 0.05+0.05*r1, glassy); roughnessFactor = mix(roughnessFactor, 0.5, mull); metalnessFactor = mix(0.12, 0.8, glassy*(1.0-mull));`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
{ vec2 j = (vec2(hash(cell), hash(cell+19.0))-0.5)*0.028*glassy; normal = normalize(normal + vec3(j, 0.0)); }`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
{ float lit = step(0.5, room)*glassy*(1.0-mull); float hang = 0.35+0.65*smoothstep(0.35, 1.0, t);
totalEmissiveRadiance += vec3(1.0,0.66,0.36)*lit*uNight*uNight*(0.35+0.9*fract(room*17.0))*hang;
totalEmissiveRadiance += uLamp*uHi*(glassy*(0.55+0.45*hang)*(1.0-0.6*mull) + 0.16); }`);
  };
  m.customProgramCacheKey = () => "facade"; m.envMapIntensity = 1.15;
  return m;
}

/** A plain surface with vertex colours that can dissolve, glow and rise out of the floor. */
export function solid(p: Part, o: { rough?: number; metal?: number; double?: boolean; hue?: string } = {}) {
  const m = new MeshStandardMaterial({ vertexColors: true, color: o.hue ?? "#ffffff", roughness: o.rough ?? 0.62, metalness: o.metal ?? 0, side: o.double ? DoubleSide : FrontSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, G, p);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uGrow;").replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.y *= uGrow;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nuniform float uFade,uHi; uniform vec3 uLamp;${NOISE}`)
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (uFade < 0.999 && ign(gl_FragCoord.xy) >= uFade) discard;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uLamp*uHi*diffuseColor.rgb;");
  };
  m.customProgramCacheKey = () => "solid"; return m;
}

/** Gives any standard material (from an imported model) the same behaviour: dissolve, cut open at a height, glow. */
export function dissolve<T extends Material>(m: T, p: Part): T {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, G, p);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vUp;").replace("#include <project_vertex>", "#include <project_vertex>\nvUp = (modelMatrix * vec4(transformed, 1.0)).y;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying float vUp; uniform float uFade,uHi,uCut; uniform vec3 uLamp;${NOISE}`)
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vUp > uCut || (uFade < 0.999 && ign(gl_FragCoord.xy) >= uFade)) discard;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uLamp*uHi*(0.35 + diffuseColor.rgb);");
  };
  m.customProgramCacheKey = () => "dissolve"; return m;
}

/** The city around: plaster, with floors and windows only scored into it. */
export function plaster() {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, G);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 aWall; varying vec3 vWall;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWall = aWall;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vWall; uniform float uNight,uHaze; uniform vec3 uHazeColor;${NOISE}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
float wall = step(0.5, vWall.z), fl = ruled(vWall.y/3.6, 0.09), wd = ruled(vWall.x/3.2+0.5, 0.2); float id = floor(vWall.z+0.1), gl = step(0.3, fract(vWall.z+0.1)), pane = wall*mix((1.0-fl)*wd*(0.55+0.3*hash(vec2(id, 3.0))), 1.0-0.75*max(fl, ruled(vWall.x/1.6, 0.05)), gl);
vec3 dark = mix(vec3(0.075,0.13,0.18), diffuseColor.rgb, gl); diffuseColor.rgb = mix(mix(diffuseColor.rgb, vec3(0.5,0.55,0.58), gl), dark, pane);`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
roughnessFactor = mix(roughnessFactor, 0.16, pane*mix(0.7, 1.0, gl)); metalnessFactor = gl*pane*0.75;`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
{ vec2 c = floor(vec2(vWall.x/3.2, vWall.y/3.6)); float w = smoothstep(0.2, 0.3, abs(fract(vWall.x/3.2)-0.5)*-1.0+0.5)*step(0.3, fract(vWall.y/3.6)); totalEmissiveRadiance += vec3(1.0,0.7,0.42)*wall*w*step(0.8, hash(c+floor(vWall.z+0.1)))*uNight*0.55*(1.0-uHaze); }`)
      .replace("#include <opaque_fragment>", "outgoingLight = mix(outgoingLight, uHazeColor, uHaze);\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => "plaster"; return m;
}

/** Streets, parks and Kuwait Bay on one sheet. */
export function sheet(mask: Texture, frame: number[]) {
  const m = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.95 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, G, { uMask: { value: mask }, uFrame: { value: frame } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vAt;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt = (modelMatrix*vec4(position, 1.0)).xz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec2 vAt; uniform sampler2D uMask; uniform float uFrame[4]; uniform float uNight,uHaze; uniform vec3 uHazeColor;${NOISE}
float wave(vec2 p){ return sin(p.x*0.11+p.y*0.07)+sin(p.x*0.05-p.y*0.13)*1.3+sin(p.x*0.23+p.y*0.19)*0.5; }`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
vec2 q = (vAt-vec2(uFrame[0],uFrame[1]))/vec2(uFrame[2]-uFrame[0],uFrame[3]-uFrame[1]); vec3 mk = texture2D(uMask, vec2(clamp(q.x,0.002,0.998), 1.0-clamp(q.y,0.002,0.998))).rgb;
float beyond = max(smoothstep(0.0, 0.03, -q.x), max(smoothstep(0.0, 0.03, q.x-1.0), smoothstep(0.0, 0.03, q.y-1.0))); mk.rb *= 1.0-beyond; float sea = max(smoothstep(0.4, 0.6, mk.g), step(q.y, 0.012)); mk.r *= 1.0-sea;
diffuseColor.rgb = mix(vec3(0.62,0.53,0.40), vec3(0.17,0.175,0.185), mk.r*0.9); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.17,0.30,0.10), mk.b*(1.0-mk.r)*0.92);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03,0.33,0.40), sea); roughnessFactor = mix(roughnessFactor, 0.22, sea); metalnessFactor = sea*0.35;`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
if (sea > 0.01) { vec2 e = vec2(1.5, 0.0); float f = 1.0-smoothstep(4.0, 30.0, fwidth(vAt.x)+fwidth(vAt.y)); vec3 wn = normalize(vec3(wave(vAt+e.xy)-wave(vAt-e.xy), 22.0, wave(vAt+e.yx)-wave(vAt-e.yx))); normal = normalize(mix(normal, (viewMatrix*vec4(wn, 0.0)).xyz, sea*f)); }`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0,0.62,0.3)*mk.r*uNight*0.075;`)
      .replace("#include <opaque_fragment>", "outgoingLight = mix(outgoingLight, uHazeColor, uHaze);\n#include <opaque_fragment>");
  };
  return m;
}

export const skyUniforms = () => ({ uHorizon: { value: new Color() }, uZenith: { value: new Color() }, uSun: { value: new Color() }, uGround: { value: new Color() }, uDir: { value: new Vector3() }, uPower: { value: 1 }, uEnv: { value: 0 } });
export const sky = (uniforms: ReturnType<typeof skyUniforms>) => new ShaderMaterial({
  side: BackSide, depthWrite: false, fog: false, uniforms,
  vertexShader: "varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position, 1.0); gl_Position = p.xyww; }",
  fragmentShader: /* glsl */ `varying vec3 vD; uniform vec3 uHorizon,uZenith,uSun,uGround,uDir; uniform float uPower,uEnv;
float n(vec3 p){ return sin(p.x*3.1+p.z*1.7)*sin(p.z*4.3-p.x*1.1)*0.5+sin(p.x*7.0+p.y*9.0+p.z*5.0)*0.25; }
void main(){ vec3 d = normalize(vD); float y = d.y, s = max(dot(d, uDir), 0.0);
vec3 c = mix(uHorizon, uZenith, 1.0-exp(-max(y, 0.0)*3.1)); c += uSun*uPower*(pow(s, 7.0)*0.06 + pow(s, 90.0)*0.16);
if (uEnv > 0.5) { c = mix(c, uHorizon*1.12, smoothstep(0.1, 0.9, n(d*1.6))*0.35*smoothstep(0.0, 0.3, y)); c += uSun*uPower*pow(s, 900.0)*6.0; c = mix(c, uGround, smoothstep(0.02, -0.06, y)); }
gl_FragColor = vec4(c, 1.0); if (uEnv < 0.5) { 
#include <tonemapping_fragment>
#include <colorspace_fragment>
} }`,
});
