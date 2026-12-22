import { asset, src, srcset } from "@shared/media";
import { useI18n } from "@shared/i18n";
/** A photograph in its own proportions: never stretched, and never cut unless the place asks for it (`fill`). */
export default function Photo({ id, sizes, first, fill, focus, alt, className = "" }: { id: string; sizes: string; first?: boolean; fill?: boolean; focus?: string; alt?: string; className?: string }) {
  const a = asset(id), { pick } = useI18n();
  return (
    <picture className={`photo ${fill ? "is-fill" : ""} ${className}`} style={{ aspectRatio: fill ? undefined : a.ratio, backgroundColor: a.color }}>
      <source type="image/avif" srcSet={srcset(a, "avif")} sizes={sizes} /><source type="image/webp" srcSet={srcset(a, "webp")} sizes={sizes} />
      <img src={src(a)} alt={alt ?? pick(a.alt)} width={1200} height={Math.round(1200 / a.ratio)} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} decoding="async" style={focus ? { objectPosition: focus } : undefined} />
    </picture>
  );
}
