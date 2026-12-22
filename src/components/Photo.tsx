import type { CSSProperties } from "react";
import { asset, src, srcset, type Tone } from "../lib/media";
import { useI18n } from "../lib/i18n";
import type { Shot } from "../data/stages";

interface Props {
  shot: Shot | string;
  /** Black-and-white print where one exists (default), or the colour photograph. */
  tone?: Tone;
  /** `fill`: covers its box. Give the box as w (vw) and h (vh) so the browser fetches the width the picture is really drawn at. */
  fill?: { w: number; h: number; mw?: number; mh?: number };
  sizes?: string; eager?: boolean;
  /** Never paint the frame before the picture. */
  sync?: boolean; alt?: string; className?: string; style?: CSSProperties;
}
const TALL = "(max-width: 899.98px)";

/** Responsive AVIF/WebP photograph, with another photograph for tall screens when the shot names one. */
export default function Photo({ shot, tone = "silver", fill, sizes = "100vw", eager, sync, alt, className = "", style }: Props) {
  const { lang } = useI18n();
  const s: Shot = typeof shot === "string" ? { id: shot } : shot;
  const a = asset(s.id), m = asset(s.m ?? s.id);
  const drawn = (ratio: number, w: number, h: number) => `max(${w}vw, ${Math.round(h * ratio)}vh)`;
  const sz = fill ? drawn(a.ratio, fill.w, fill.h) : sizes, msz = fill ? drawn(m.ratio, fill.mw ?? 100, fill.mh ?? fill.h) : sizes;
  const vars = fill ? { "--f": s.focus ?? "50% 50%", "--mf": s.mf ?? s.focus ?? "50% 50%" } : { aspectRatio: String(a.ratio) };
  return (
    <picture className={`ph ${fill ? "is-fill" : ""} ${className}`} style={{ backgroundColor: tone === "silver" ? "#8b8880" : a.color, ...vars, ...style } as CSSProperties}>
      {fill && <source media={TALL} type="image/avif" srcSet={srcset(m, "avif", tone)} sizes={msz} />}
      {fill && <source media={TALL} type="image/webp" srcSet={srcset(m, "webp", tone)} sizes={msz} />}
      <source type="image/avif" srcSet={srcset(a, "avif", tone)} sizes={sz} />
      <source type="image/webp" srcSet={srcset(a, "webp", tone)} sizes={sz} />
      <img src={src(a, 1200, tone)} alt={alt ?? a.alt[lang]} width={1200} height={Math.round(1200 / a.ratio)} loading={eager ? "eager" : "lazy"} decoding={sync ? "sync" : "async"} fetchPriority={eager ? "high" : undefined} draggable={false} />
    </picture>
  );
}
