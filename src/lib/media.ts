import manifest from "../data/media.manifest.json";
import type { Lang } from "../data/types";

export interface Asset {
  alt: Record<Lang, string>; ratio: number; widths: number[]; base: string; color: string;
  /** Widths of the black-and-white print, where there is one (tools/silver.py). Rooms have none: they stay in colour. */
  silver?: number[];
}

const assets = manifest.assets as unknown as Record<string, Asset>;

export function asset(id: string): Asset {
  const a = assets[id];
  if (!a) throw new Error(`Unknown media id "${id}" — add it to media/catalog.json and run npm run media`);
  return a;
}
/** Prefixes a public path ("/media/…") with the deploy base ("/repo/"). */
export const pub = (p: string) => ((import.meta.env.VITE_MEDIA_BASE as string | undefined) || import.meta.env.BASE_URL).replace(/\/$/, "") + p;

export type Tone = "silver" | "colour";
/** How the site shows its photographs unless a picture says otherwise: "colour", or "silver" for the black-and-white prints. */
export const TONE: Tone = "colour";
const files = (a: Asset, tone: Tone) => (tone === "silver" && a.silver ? { base: `${pub(a.base)}-silver`, widths: a.silver } : { base: pub(a.base), widths: a.widths });
export const srcset = (a: Asset, ext: "avif" | "webp", tone: Tone = TONE) => { const f = files(a, tone); return f.widths.map((w) => `${f.base}-${w}.${ext} ${w}w`).join(", "); };
export const src = (a: Asset, want = 1200, tone: Tone = TONE) => { const f = files(a, tone); return `${f.base}-${f.widths.find((x) => x >= want) ?? f.widths[f.widths.length - 1]}.webp`; };
/** What stands in the frame until the photograph arrives. */
export const ground = (a: Asset, tone: Tone = TONE) => (tone === "silver" && a.silver ? "#35342f" : a.color);
