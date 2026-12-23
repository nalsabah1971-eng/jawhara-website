/** Everything is worked out in display colours, so that a photograph comes out exactly as it went in. */
const NOISE = /* glsl */ `
uniform sampler2D uNoise;
float n2(vec2 p){ return texture2D(uNoise, p).r; }
float fbm(vec2 p){ return n2(p)*.53 + n2(p*2.03+.17)*.27 + n2(p*4.1+.61)*.13 + n2(p*8.3+.3)*.07; }
`;
export const worldVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }`;

/** Sky, pearl and water, in one pass over the whole picture. */
export const worldFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes; uniform float uHor, uTime, uPr, uCalm, uMist, uCam, uPan; uniform vec2 uPearl; uniform vec3 uC0, uC1, uC2, uGlow; uniform sampler2D uMirror;
${NOISE}
vec3 sky(vec2 p, float soft){
  float h = max(p.y, 0.);
  vec3 c = mix(uC2, uC1, smoothstep(0., .62, h)); c = mix(c, uC0, smoothstep(.35, 1.55, h));
  vec2 q = p - uPearl; float d = length(q);
  // Long thin cloud, lit from where the pearl is.
  vec2 cp = vec2((p.x + uPan) * .16 + uTime * .0012, h * .40 + .13); cp.y += (n2(cp * vec2(.9, .5)) - .5) * .16; cp.x += p.x * h * .03;
  float cl = fbm(cp); float veil = smoothstep(.46, .8, cl) * smoothstep(.02, .4, h);
  float lit = exp(-d * 1.05);
  c = mix(c, mix(mix(uC2, uC1, .35), uGlow, lit), veil * (.18 + .55 * lit));
  c += (uGlow - c) * (exp(-d * d * 3.6) * .3 + exp(-d * 1.9) * .2);
  float R = uPr, r = d / R, e = soft + fwidth(r) * 1.2, disc = 1. - smoothstep(1. - e, 1. + e * .3, r);
  if (disc > 0.) {
    float rr = min(r, 1.), z = sqrt(1. - rr * rr); vec3 n = vec3(q / R, z);
    // Nacre: thin layers, each a slightly different colour, seen through one another.
    float lay = fbm(n.xy * .16 + n.z * .07 + .4), band = z * 5.2 + lay * 4.4 + n.x * 1.3;
    vec3 iri = .5 + .5 * cos(6.2831 * (band * .42 + vec3(0., .33, .62)));
    float key = clamp(dot(n, normalize(vec3(-.45, .62, .64))), 0., 1.);
    vec3 pearl = mix(vec3(.60,.50,.47), vec3(.985,.955,.915), smoothstep(-.1, .92, key));
    pearl *= .93 + .13 * iri * (1.15 - key * .7);
    pearl -= vec3(.07,.075,.07) * smoothstep(.12, .0, abs(n.y + .28 + lay * .06 - .03)) * (1. - key * .6); // the horizon, seen in it
    pearl += vec3(1., .98, .95) * (pow(key, 60.) * .55 + pow(key, 9.) * .10) + uGlow * pow(1. - z, 3.) * .28;
    pearl = mix(pearl, pearl * uGlow * 1.04, .7);
    c = mix(c, pearl, disc);
  }
  return c;
}
void main(){
  float a = uRes.x / uRes.y; vec2 p = vec2((vUv.x * 2. - 1.) * a, vUv.y * 2. - 1. - uHor);
  vec3 c;
  if (p.y >= 0.) c = sky(p, .0);
  else {
    float dy = -p.y, far = uCam / (dy + .004);                       // distance over the water
    vec2 w = vec2((p.x) * far * .9 + uPan * .6, far * 1.6);
    float r1 = n2(w * .55 + vec2(uTime * .008, uTime * .021)) - .5, r2 = n2(w * 1.7 - vec2(uTime * .017, uTime * .012)) - .5, r3 = n2(vec2(w.x * .5, w.y * 4.) + uTime * .02) - .5;
    float rip = r1 * .6 + r2 * .3 + r3 * .35, amp = smoothstep(0., .5, dy);
    vec2 off = vec2(rip * .016, rip * .05) * (.12 + 1.5 * amp);
    vec3 s = sky(vec2(p.x + off.x * 2., dy * 1.02 + off.y * 1.5), .12);
    s = mix(s, mix(uC2, uC1, smoothstep(0., .9, dy)), uCalm * smoothstep(.03, .3, dy) * .8);
    vec4 m = texture2D(uMirror, clamp(vUv + off * vec2(1. / a, 1.) , vec2(.001), vec2(.999))) * (1. - uCalm * smoothstep(.05, .34, dy)); // still water loses the picture towards us, and words can stand on it
    c = s * (1. - m.a) + m.rgb;
    c = mix(c, mix(uC0, uC1, .3) * .8, smoothstep(.0, 1.25, dy) * .42); // deeper towards us
    c += uGlow * smoothstep(.2, .42, rip) * .10 * exp(-abs(p.x - uPearl.x) * 2.2) * (1. - amp * .5);
  }
  float band = exp(-abs(p.y) * 15.) * .55 + exp(-abs(p.y) * 4.) * .16; c = mix(c, mix(uC2, uGlow, .25), band * uMist);
  c += (n2(vUv * uRes / 256. + fract(uTime * 3.7)) - .5) * .022;      // grain: no banding, nothing plastic
  gl_FragColor = vec4(c, 1.);
}`;

export const towerVert = /* glsl */ `
attribute vec3 face; varying vec2 vUv; varying vec3 vN, vW; varying float vH; uniform float uFlip; uniform vec3 uAt;
void main(){ vUv = uv; vN = face; vec3 w = position * uAt.z + vec3(uAt.x, 0., uAt.y); vW = w; vH = uv.y; w.y *= uFlip; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
export const towerFrag = /* glsl */ `
precision highp float;
varying vec2 vUv; varying vec3 vN, vW; varying float vH;
uniform sampler2D uMap; uniform vec2 uTexel; uniform float uDrawn, uBuilt, uHaze, uShade, uLamps, uLamp, uFill, uMist, uTime, uFlip; uniform vec3 uC1, uC2, uGlow, uInk, uTint, uLight, uCamera;
${NOISE}
float lum(vec4 t){ return dot(t.rgb, vec3(.3,.59,.11)); }
void main(){
  vec4 t = texture2D(uMap, vUv); vec2 fw = fwidth(vUv);
  vec3 haze = mix(uC2, uGlow, .12);
  // The drawing: the edges of the photograph itself, one screen pixel wide.
  vec2 e = max(fw * .8, uTexel);
  vec4 l = texture2D(uMap, vUv - vec2(e.x, 0.)), r = texture2D(uMap, vUv + vec2(e.x, 0.)), u = texture2D(uMap, vUv + vec2(0., e.y)), d = texture2D(uMap, vUv - vec2(0., e.y));
  float g = length(vec2(lum(l) - lum(r), lum(u) - lum(d))) / max(.35, sqrt(lum(t) + .1)); float outl = length(vec2(l.a - r.a, u.a - d.a));
  float line = clamp(smoothstep(.07, .42, g) * .8 + smoothstep(.2, .8, outl), 0., 1.);
  float wob = (n2(vec2(vUv.x * .7, vH * .3)) - .5) * .06;
  float up = smoothstep(0., .05, uDrawn * 1.12 - vH + wob);
  float top = uBuilt * 1.22 - .08 - vH + wob, seen = smoothstep(0., .1, top) * step(.001, uBuilt);
  // The photograph, in the light of the hour.
  vec3 c = t.rgb / max(t.a, .001); vec3 V = normalize(uCamera - vW), L = normalize(uLight - vW), n = normalize(vN);
  float key = dot(n, L); vec3 lit = c * uTint * (1. + uShade * (key * .5 - .06));
  float glass = clamp((c.b - c.r) * 2.6 + .05, 0., 1.); vec3 R = reflect(-V, n);
  vec3 off = R - L; float spot = exp(-dot(off, off) * 7.) , pane = .55 + .9 * n2(floor(vUv * vec2(26., 90.)) / vec2(26., 90.) * 3.1);
  lit += uGlow * spot * pane * glass * .34;                              // the pearl, passing over the glass
  float warm = smoothstep(.03, .2, c.r - c.b) * uLamp; lit = mix(lit, c * vec3(1.35, 1.12, .8) + vec3(.16, .08, 0.) * warm, warm * uLamps); // windows that are lit in the photograph stay lit
  lit = mix(lit, haze, uHaze);
  vec3 ink = mix(uInk, haze, uHaze * .6); vec3 drawn = mix(mix(haze, uC1, .4), ink, line); float da = mix(uFill, 1., line * .92);
  vec3 col = mix(drawn, lit, seen); float al = mix(da, 1., seen);
  float seam = exp(-pow((top - .05) * 26., 2.)) * step(.001, uBuilt) * step(uBuilt, .999); col += uGlow * seam * .75; al = max(al, seam * .8);
  // Standing in morning mist
  float y = vW.y, dr = n2(vec2(vW.x * .35 + uTime * .006, y * .8)); float m = (1. - smoothstep(-.02, .085 + dr * .13, y)) * uMist;
  col = mix(col, haze, m * .96); al *= mix(1., smoothstep(-.0, .035, y), uMist);
  al *= t.a * up; gl_FragColor = vec4(col * al, al);
}`;

/** The name of a tower, standing in the water behind it. */
export const nameVert = /* glsl */ `varying vec2 vUv; varying float vY; uniform float uFlip; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vY = w.y; w.y *= uFlip; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const nameFrag = /* glsl */ `precision highp float; varying vec2 vUv; varying float vY; uniform sampler2D uMap; uniform float uOn; uniform vec3 uInk, uC2;
void main(){ float a = texture2D(uMap, vUv).a; float rise = smoothstep(0., .3, uOn * 1.3 - vUv.y); float m = 1. - smoothstep(0., .1, vY); a *= rise * (1. - m * .8); vec3 c = mix(uInk, uC2, m * .6); gl_FragColor = vec4(c * a, a); }`;
