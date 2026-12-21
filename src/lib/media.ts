import manifest from "../data/media.manifest.json";
import type { Lang } from "../data/types";

export interface Asset {
  property: string; kind: string; placement: string; identifiedBy: string;
  alt: Record<Lang, string>; focus?: number[];
  stage: string; ratio: number; widths: number[]; base: string; placeholder: string; color: string;
  masterResolution: number[];
  origin?: string; post?: string; published?: boolean;
}

const assets = manifest.assets as unknown as Record<string, Asset>;

export function asset(id: string): Asset {
  const a = assets[id];
  if (!a) throw new Error(`Unknown media id "${id}" — add it to media/catalog.json and run npm run media`);
  return a;
}
/** Prefixes a public path ("/media/…") with the deploy base ("/repo/"). */
export const pub = (p: string) => import.meta.env.BASE_URL.replace(/\/$/, "") + p;

export const srcset = (a: Asset, ext: "avif" | "webp") => a.widths.map((w) => `${pub(a.base)}-${w}.${ext} ${w}w`).join(", ");
export const src = (a: Asset, want = 1200, ext: "avif" | "webp" = "webp") => {
  const w = a.widths.find((x) => x >= want) ?? a.widths[a.widths.length - 1];
  return `${pub(a.base)}-${w}.${ext}`;
};
export const focusOf = (a: Asset) => `${(a.focus?.[0] ?? 0.5) * 100}% ${(a.focus?.[1] ?? 0.5) * 100}%`;
