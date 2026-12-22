import { Color, Vector3 } from "three";

/**
 * The light over the model. `hour` runs from 6 to 21; the sun travels its real compass path over Kuwait City at the equinox.
 * The plan of the city is turned 42° (tools/city3d.py), so compass directions are turned with it.
 */
export interface Look { horizon: Color; zenith: Color; sun: Color; power: number; fill: number; night: number; dir: Vector3; ground: Color }
const KEYS: Array<[number, string, string, string, number, number, number]> = [
  // hour, horizon,  zenith,    sun,       sun power, sky fill, night
  [6.0, "#e9c7ad", "#7d97ab", "#ffc592", 1.5, 0.55, 0.35],
  [8.5, "#e6e0d4", "#7fa6bb", "#ffe6c4", 3.5, 0.62, 0],
  [13.0, "#dfe2de", "#7aa4ba", "#fff4e0", 3.6, 0.68, 0],
  [16.4, "#e8dcc8", "#7ba0b5", "#ffdaa8", 3.6, 0.6, 0],
  [17.8, "#e2a27a", "#4b6881", "#ff9e5c", 2.1, 0.5, 0.45],
  [18.8, "#8a7886", "#1c3650", "#a9a0b8", 0.5, 0.34, 0.9],
  [20.0, "#274457", "#0a1c2b", "#8fb4d6", 0.5, 0.3, 1],
  [21.0, "#1b2f3c", "#07131d", "#8fb4d6", 0.36, 0.2, 1],
];
const T = (42 * Math.PI) / 180, E = new Vector3(Math.cos(T), 0, Math.sin(T)), N = new Vector3(Math.sin(T), 0, -Math.cos(T));
const a = new Color(), b = new Color();
export const emptyLook = (): Look => ({ horizon: new Color(), zenith: new Color(), sun: new Color(), power: 1, fill: 1, night: 0, dir: new Vector3(0, 1, 0), ground: new Color() });

export function lookAt(hour: number, out: Look): Look {
  const h = Math.min(21, Math.max(6, hour)); let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= h) i++;
  const p = KEYS[i], q = KEYS[i + 1], t = (h - p[0]) / (q[0] - p[0]), mix = (k: 4 | 5 | 6) => p[k] + (q[k] - p[k]) * t;
  out.horizon.copy(a.set(p[1])).lerp(b.set(q[1]), t); out.zenith.copy(a.set(p[2])).lerp(b.set(q[2]), t); out.sun.copy(a.set(p[3])).lerp(b.set(q[3]), t);
  out.power = mix(4); out.fill = mix(5); out.night = mix(6);
  out.ground.copy(out.horizon).multiplyScalar(0.55);
  const lat = (29.37 * Math.PI) / 180, w = ((h - 12) / 12) * Math.PI; // hour angle
  const alt = Math.asin(Math.cos(lat) * Math.cos(w)), up = Math.max(alt, h > 18 ? 0.75 : 0.16); // after sunset: a high, faint moon
  const east = -Math.sin(w), north = -Math.sin(lat) * Math.cos(w), l = Math.hypot(east, north) || 1;
  out.dir.set(0, 0, 0).addScaledVector(E, (east / l) * Math.cos(up)).addScaledVector(N, (north / l) * Math.cos(up)); out.dir.y = Math.sin(up);
  out.dir.normalize();
  return out;
}
