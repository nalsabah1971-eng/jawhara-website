import type { CSSProperties } from "react";
import { asset, ground, src, srcset } from "../lib/media";

/** One window: a whole photograph, centred on its tower at any width. `h`: how high the window is drawn, as a CSS length, for the choice of file. */
export default function Bay({ id, axis, h, alt = "", eager, className = "" }: { id: string; axis: number; h: string; alt?: string; eager?: boolean; className?: string }) {
  const a = asset(id), sizes = `calc(${h} * ${a.ratio.toFixed(2)})`;
  return (
    <picture className={`bay-pic ${className}`} style={{ "--r": a.ratio, "--x": axis, backgroundColor: ground(a) } as CSSProperties}>
      <source type="image/avif" srcSet={srcset(a, "avif")} sizes={sizes} /><source type="image/webp" srcSet={srcset(a, "webp")} sizes={sizes} />
      <img src={src(a, 800)} alt={alt} width={800} height={Math.round(800 / a.ratio)} loading={eager ? "eager" : "lazy"} decoding="async" fetchPriority={eager ? "high" : undefined} draggable={false} />
    </picture>
  );
}
