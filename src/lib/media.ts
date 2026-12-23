import manifest from "../data/media.manifest.json";
import type { Lang } from "../data/types";

export interface Asset {
  alt: Record<Lang, string>; ratio: number; widths: number[]; base: string; color: string;
}

const assets = manifest.assets as unknown as Record<string, Asset>;

export function asset(id: string): Asset {
  const a = assets[id];
  if (!a) throw new Error(`Unknown media id "${id}" — add it to media/catalog.json and run npm run media`);
  return a;
}
/** Prefixes a public path ("/media/…") with the deploy base ("/repo/"). */
export const pub = (p: string) => ((import.meta.env.VITE_MEDIA_BASE as string | undefined) || import.meta.env.BASE_URL).replace(/\/$/, "") + p;

export const srcset = (a: Asset, ext: "avif" | "webp") => a.widths.map((w) => `${pub(a.base)}-${w}.${ext} ${w}w`).join(", ");
export const src = (a: Asset, want = 1200) => `${pub(a.base)}-${a.widths.find((x) => x >= want) ?? a.widths[a.widths.length - 1]}.webp`;
