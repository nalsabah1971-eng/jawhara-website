import type { Ask } from "./shots";

/** What the pages ask of the picture. The picture itself (engine.ts, with three.js) loads later and follows. */
export interface Want { from: Ask; to?: Ask; t?: number; /** quick: driven by the scroll. slow: a camera move */ pace: "quick" | "slow" }
type On = (w: Want | null) => void;
let want: Want | null = null;
const subs = new Set<On>();
export const ask = (w: Want | null) => { want = w; subs.forEach((f) => f(w)); };
export const wanted = () => want;
export const onAsk = (f: On) => { subs.add(f); return () => { subs.delete(f); }; };

let open = true;
export const see = (v: boolean) => { if (open === v) return; open = v; subs.forEach((f) => f(want)); };
export const seen = () => open;

/** Where each tower is on the screen, for the links that lie over it: [left, top, width, height] in px, written by the engine every frame. */
export type Boxes = Float32Array;
let draw: ((b: Boxes) => void) | null = null;
export const onBoxes = (f: (b: Boxes) => void, off = false) => { if (!off) draw = f; else if (draw === f) draw = null; };
export const boxes = (b: Boxes) => draw?.(b);
/** The opening has played (or was skipped). */
export const played = { intro: false };
