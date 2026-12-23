import type { L10n } from "./types";

/**
 * Art direction, one entry per tower. Photographs keep the colours they were taken in.
 *  hero   the opening of its own page. "full": landscape photograph edge to edge. "split": portrait photograph beside the name.
 *  scene  its chapter in the homepage sequence (components/Seven.tsx, styles .sc-*); every tower has its own composition
 *  out/in the photographs on its page, row by row. Rows keep every photograph whole: nothing is cropped.
 * A shot can name another photograph (m) and focal point (mf) for tall screens.
 */
export interface Shot { id: string; focus?: string; m?: string; mf?: string }
export interface Row { ids: string[]; fit: "full" | "wide" | "start" | "end" }
export interface Stage {
  name: L10n;
  hero: Shot & { kind: "full" | "split" };
  scene: { kind: "avenue" | "ledge" | "night" | "dusk" | "curve" | "climb"; main: Shot; side?: string; from: [number, number] };
  /** The photograph of the "next tower" link, when the opening one is too narrow for it. */
  next?: Shot; film?: string; out: Row[]; in: Row[];
}

const S = "shaikha-tower/", D = "downtown-tower/", P = "pearl-towers/", W = "salwa-tower/", J = "al-jawhara-tower/", K = "silk-tower/";

export const stages: Record<string, Stage> = {
  "al-jawhara-tower": {
    name: { en: "Al Jawhara", ar: "الجوهرة" },
    hero: { kind: "full", id: J + "photo-avenue", focus: "50% 22%", m: J + "photo-corner", mf: "50% 30%" },
    scene: { kind: "avenue", main: { id: J + "photo-avenue", focus: "50% 14%", m: J + "photo-corner", mf: "50% 20%" }, from: [0.6, 0.45] },
    film: "al-jawhara-aerial",
    out: [{ fit: "wide", ids: [J + "photo-street"] }, { fit: "full", ids: [J + "photo-corner", J + "photo-palm"] }, { fit: "end", ids: [J + "photo-terrace"] }],
    in: [],
  },
  "shaikha-tower": {
    name: { en: "Shaikha", ar: "شيخة" },
    hero: { kind: "full", id: S + "photo-evening", focus: "50% 40%", m: S + "photo-skyline", mf: "50% 30%" },
    scene: { kind: "avenue", main: { id: S + "photo-evening", focus: "50% 40%", m: S + "photo-skyline", mf: "50% 30%" }, from: [0.5, 0.4] },
    film: "shaikha-tower",
    out: [{ fit: "wide", ids: [S + "photo-twins", S + "photo-skyline"] }, { fit: "full", ids: [S + "photo-crowns"] }, { fit: "wide", ids: [S + "photo-white-face", S + "ig-facade-up"] }],
    in: [{ fit: "start", ids: [S + "ig-retail-unit"] }],
  },
  "downtown-tower": {
    name: { en: "Downtown", ar: "داون تاون" },
    hero: { kind: "split", id: D + "photo-rooftop", focus: "50% 12%" },
    scene: { kind: "ledge", main: { id: D + "photo-rooftop", focus: "50% 12%" }, side: D + "photo-front", from: [0.72, 0.42] },
    next: { id: D + "photo-front", focus: "50% 10%", m: D + "photo-rooftop", mf: "50% 12%" },
    out: [{ fit: "wide", ids: [D + "photo-front", D + "photo-rooftop"] }, { fit: "full", ids: [D + "photo-arrival", D + "ig-entrance"] }],
    in: [],
  },
  "pearl-tower-1": {
    name: { en: "Pearl 1", ar: "اللؤلؤة ١" },
    hero: { kind: "split", id: P + "photo-avenue", focus: "50% 30%" },
    scene: { kind: "night", main: { id: P + "photo-avenue", focus: "50% 40%" }, side: P + "ig-lobby", from: [0.3, 0.45] },
    film: "pearl-tower-1",
    out: [{ fit: "end", ids: [P + "ig-beside-al-jawhara"] }],
    in: [{ fit: "wide", ids: [P + "ig-lobby", P + "interior-reception"] }, { fit: "full", ids: [P + "ig-executive", P + "ig-boardroom", P + "ig-office"] }, { fit: "wide", ids: [P + "ig-reception-desk", P + "ig-kuwait-relief", P + "ig-office-view"] }],
  },
  "pearl-tower-2": {
    name: { en: "Pearl 2", ar: "اللؤلؤة ٢" },
    hero: { kind: "full", id: P + "photo-dusk", focus: "50% 12%", mf: "46% 40%" },
    scene: { kind: "dusk", main: { id: P + "photo-dusk", focus: "50% 10%", mf: "46% 40%" }, from: [0.5, 0.5] },
    film: "pearl-tower-2",
    out: [{ fit: "wide", ids: [P + "ig-twin-podium", P + "ig-twin-aerial"] }, { fit: "start", ids: [P + "ig-pearls-sea"] }],
    in: [{ fit: "end", ids: [P + "ig-lobby-wide"] }],
  },
  "silk-tower": {
    name: { en: "Silk", ar: "الحرير" },
    hero: { kind: "full", id: K + "photo-curves", focus: "50% 38%", m: K + "photo-front", mf: "50% 40%" },
    scene: { kind: "curve", main: { id: K + "photo-curves", focus: "50% 38%", m: K + "photo-front", mf: "50% 40%" }, from: [0.45, 0.4] },
    out: [{ fit: "wide", ids: [K + "photo-front", K + "photo-corner"] }, { fit: "start", ids: [K + "collage-crown-signage"] }],
    in: [],
  },
  "salwa-tower": {
    name: { en: "Salwa", ar: "سلوى" },
    hero: { kind: "split", id: W + "photo-palms", focus: "45% 40%" },
    scene: { kind: "climb", main: { id: W + "photo-up", focus: "50% 60%" }, side: W + "ig-aerial-signage", from: [0.25, 0.4] },
    film: "salwa-tower",
    out: [{ fit: "full", ids: [W + "photo-palms", W + "photo-up", W + "ig-liberation"] }, { fit: "wide", ids: [W + "photo-entrance"] }, { fit: "end", ids: [W + "photo-facade"] }],
    in: [{ fit: "full", ids: [W + "ig-reception", W + "ig-sign", W + "ig-lift-lobby"] }],
  },
};
