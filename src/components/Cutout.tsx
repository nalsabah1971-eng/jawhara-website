import { cutOf } from "../data/stages";
import { pub } from "../lib/media";

/** A tower standing free of its photograph (tools/cutouts.py). `sizes` is the drawn WIDTH. */
export default function Cutout({ slug, sizes, eager, ahead, alt = "", className = "" }: { slug: string; sizes: string; eager?: boolean; ahead?: boolean; alt?: string; className?: string }) {
  const c = cutOf(slug);
  const set = (ext: string) => c.heights.map((h) => `${pub(`/media/cutouts/${slug}-${h}.${ext}`)} ${Math.round(h * c.ratio)}w`).join(", ");
  const h = c.heights[1] ?? c.heights[0];
  return (
    <picture className={`cut ${className}`}>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <img src={pub(`/media/cutouts/${slug}-${h}.webp`)} srcSet={set("webp")} sizes={sizes} width={Math.round(h * c.ratio)} height={h}
        alt={alt} loading={eager || ahead ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" draggable={false} />
    </picture>
  );
}
