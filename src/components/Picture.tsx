import { useEffect, useRef, useState, type CSSProperties } from "react";
import { asset, focusOf, src, srcset } from "../lib/media";
import { useI18n } from "../lib/i18n";

interface Props {
  id: string;
  /** CSS `sizes` — be honest, it decides which file the browser downloads. */
  sizes: string;
  eager?: boolean;
  /** Fetch now, at normal priority, although it is still off screen. */
  ahead?: boolean;
  fill?: boolean;
  className?: string;
  alt?: string;
  style?: CSSProperties;
  /** object-position override for a crop chosen by hand. */
  focus?: string;
}

/** Responsive AVIF/WebP picture with blurred placeholder, driven entirely by the media manifest. */
export default function Picture({ id, sizes, eager, ahead, fill, className = "", alt, style, focus }: Props) {
  const a = asset(id);
  const { lang } = useI18n();
  const img = useRef<HTMLImageElement>(null);
  const box = useRef<HTMLSpanElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [fitSizes, setFitSizes] = useState<string | null>(null);
  useEffect(() => { if (img.current?.complete && img.current.naturalWidth) setLoaded(true); }, []);
  // A `fill` picture is cropped to cover its box. In a tall, narrow box (the hero slits, the tower page) the
  // image is drawn far wider than the box, so a width-based `sizes` would fetch a file that then gets blown up
  // and looks smeared. Measure the box and ask for the width the image is really drawn at. Only ever grows.
  useEffect(() => {
    const el = box.current;
    if (!fill || !el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (!width || !height) return;
      const need = Math.ceil(Math.max(width, height * a.ratio));
      setFitSizes((prev) => (prev && parseInt(prev, 10) >= need ? prev : `${need}px`));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fill, a.ratio]);
  const sz = fitSizes ?? sizes;
  const [w, h] = a.masterResolution;
  return (
    <span
      ref={box}
      className={`pic ${fill ? "fill" : ""} ${loaded ? "is-loaded" : ""} ${className}`}
      style={{ backgroundImage: `url(${a.placeholder})`, backgroundColor: a.color, aspectRatio: fill ? undefined : String(a.ratio), ...style }}
    >
      <picture>
        <source type="image/avif" srcSet={srcset(a, "avif")} sizes={sz} />
        <source type="image/webp" srcSet={srcset(a, "webp")} sizes={sz} />
        <img
          ref={img}
          src={src(a, 800)}
          alt={alt ?? a.alt[lang]}
          width={w}
          height={h}
          loading={eager || ahead ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={eager ? "high" : undefined}
          style={{ objectPosition: focus ?? focusOf(a) }}
          onLoad={() => setLoaded(true)}
          draggable={false}
        />
      </picture>
    </span>
  );
}
