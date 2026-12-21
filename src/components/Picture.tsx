import { useEffect, useRef, useState, type CSSProperties } from "react";
import { asset, focusOf, src, srcset } from "../lib/media";
import { useI18n } from "../lib/i18n";

interface Props {
  id: string;
  /** CSS `sizes` — be honest, it decides which file the browser downloads. */
  sizes: string;
  eager?: boolean;
  fill?: boolean;
  className?: string;
  alt?: string;
  style?: CSSProperties;
}

/** Responsive AVIF/WebP picture with blurred placeholder, driven entirely by the media manifest. */
export default function Picture({ id, sizes, eager, fill, className = "", alt, style }: Props) {
  const a = asset(id);
  const { lang } = useI18n();
  const img = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { if (img.current?.complete && img.current.naturalWidth) setLoaded(true); }, []);
  const [w, h] = a.masterResolution;
  return (
    <span
      className={`pic ${fill ? "fill" : ""} ${loaded ? "is-loaded" : ""} ${className}`}
      style={{ backgroundImage: `url(${a.placeholder})`, backgroundColor: a.color, aspectRatio: fill ? undefined : String(a.ratio), ...style }}
    >
      <picture>
        <source type="image/avif" srcSet={srcset(a, "avif")} sizes={sizes} />
        <source type="image/webp" srcSet={srcset(a, "webp")} sizes={sizes} />
        <img
          ref={img}
          src={src(a, 800)}
          alt={alt ?? a.alt[lang]}
          width={w}
          height={h}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={eager ? "high" : undefined}
          style={{ objectPosition: focusOf(a) }}
          onLoad={() => setLoaded(true)}
          draggable={false}
        />
      </picture>
    </span>
  );
}
