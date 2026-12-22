import cut from "./cutouts.json";
import type { L10n } from "./types";

/**
 * Art direction, one entry per tower. Colours are the sky of the tower's own photograph (see
 * src/data/cutouts.json), deepened only where white text has to stay readable on it.
 *  comp  how the tower stands in its full-screen stage (styles/stage.css .comp-*)
 *  bay   width of the tower inside its bay of the colonnade, % of the bay
 *  rows  the composition of the photographs on its page
 */
export type Comp = "edge" | "vertical" | "centre" | "left" | "macro" | "tall";
export interface Row { kind: "bleed" | "pair" | "trio" | "solo" | "film"; ids: string[]; focus?: string }
export interface Stage { name: L10n; sky: [string, string]; tone: "ink" | "white"; comp: Comp; bay: number; rows: Row[] }

const S = "shaikha-tower/", D = "downtown-tower/", P = "pearl-towers/", W = "salwa-tower/", J = "al-jawhara-tower/", K = "silk-tower/";

export const stages: Record<string, Stage> = {
  "al-jawhara-tower": {
    name: { en: "Al Jawhara", ar: "الجوهرة" }, sky: ["#99d9f4", "#dff1f8"], tone: "ink", comp: "edge", bay: 84,
    rows: [
      { kind: "bleed", ids: [J + "photo-street"], focus: "50% 60%" },
      { kind: "pair", ids: [J + "photo-corner", J + "photo-avenue"] },
      { kind: "film", ids: ["al-jawhara-aerial"] },
      { kind: "pair", ids: [J + "photo-terrace", J + "photo-palm"] },
    ],
  },
  "shaikha-tower": {
    name: { en: "Shaikha", ar: "شيخة" }, sky: ["#1c6cb6", "#2679c2"], tone: "white", comp: "vertical", bay: 86,
    rows: [
      { kind: "bleed", ids: [S + "ig-crown"], focus: "50% 14%" },
      { kind: "pair", ids: [S + "photo-skyline", S + "photo-white-face"] },
      { kind: "film", ids: ["shaikha-tower"] },
      { kind: "pair", ids: [S + "ig-facade-up", S + "photo-crowns"] },
    ],
  },
  "downtown-tower": {
    name: { en: "Downtown", ar: "داون تاون" }, sky: ["#6da2d9", "#7fabdc"], tone: "ink", comp: "centre", bay: 100,
    rows: [
      { kind: "bleed", ids: [D + "exterior-terrace-signage"], focus: "50% 38%" },
      { kind: "pair", ids: [D + "photo-front", D + "photo-gulf"] },
      { kind: "film", ids: ["downtown-tower"] },
      { kind: "pair", ids: [D + "photo-arrival", D + "ig-rooftop"] },
    ],
  },
  "pearl-tower-1": {
    name: { en: "Pearl 1", ar: "اللؤلؤة ١" }, sky: ["#8d97ae", "#b0b6c4"], tone: "ink", comp: "left", bay: 97,
    rows: [
      { kind: "bleed", ids: [P + "ig-lobby"], focus: "50% 42%" },
      { kind: "trio", ids: [P + "ig-boardroom", P + "ig-office", P + "ig-lobby-wide"] },
      { kind: "film", ids: ["pearl-tower-1"] },
      { kind: "pair", ids: [P + "photo-avenue", P + "ig-office-interior"] },
    ],
  },
  "pearl-tower-2": {
    name: { en: "Pearl 2", ar: "اللؤلؤة ٢" }, sky: ["#95d8f1", "#cdeef5"], tone: "ink", comp: "centre", bay: 80,
    rows: [
      { kind: "bleed", ids: [P + "photo-dusk"], focus: "50% 24%" },
      { kind: "pair", ids: [P + "ig-twin-podium", P + "ig-beside-al-jawhara"] },
      { kind: "film", ids: ["pearl-tower-2"] },
    ],
  },
  "silk-tower": {
    name: { en: "Silk", ar: "الحرير" }, sky: ["#9eb1cc", "#c3d2e2"], tone: "ink", comp: "macro", bay: 100,
    rows: [
      { kind: "bleed", ids: [K + "photo-curves"], focus: "50% 30%" },
      { kind: "pair", ids: [K + "photo-front", K + "exterior-street-a"] },
      { kind: "solo", ids: [K + "collage-crown-signage"] },
    ],
  },
  "salwa-tower": {
    name: { en: "Salwa", ar: "سلوى" }, sky: ["#2c5b90", "#3b6da3"], tone: "white", comp: "tall", bay: 96,
    rows: [
      { kind: "bleed", ids: [W + "ig-lobby"], focus: "50% 50%" },
      { kind: "pair", ids: [W + "photo-facade", W + "photo-up"] },
      { kind: "film", ids: ["salwa-tower"] },
      { kind: "trio", ids: [W + "ig-lift-lobby", W + "photo-palms", W + "ig-liberation"] },
      { kind: "solo", ids: [W + "photo-entrance"] },
    ],
  },
};

export interface Cut { source: string; ratio: number; heights: number[]; sky: string[] }
export const cutOf = (slug: string) => (cut as Record<string, Cut>)[slug];
export const skyVars = (slug: string) => {
  const s = stages[slug];
  return { "--sky0": s.sky[0], "--sky1": s.sky[1], "--tone": s.tone === "ink" ? "var(--ink)" : "#fff" } as React.CSSProperties;
};
