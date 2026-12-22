import { useRef, useState, type CSSProperties } from "react";
import type { Row } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { asset } from "../lib/media";
import Lightbox from "./Lightbox";
import Photo from "./Photo";

/** Photographs set in rows of equal height, each one whole. Prints open full size in colour. */
export default function Gallery({ rows, tone }: { rows: Row[]; tone: "silver" | "colour" }) {
  const { t, lang, pick } = useI18n();
  const ids = rows.flatMap((r) => r.ids);
  const [open, setOpen] = useState<number | null>(null), opener = useRef<HTMLElement | null>(null);
  return (
    <div className="gal">
      {rows.map((r) => {
        const sum = r.ids.reduce((s, id) => s + asset(id).ratio, 0), share = r.fit === "full" ? 100 : r.fit === "wide" ? 84 : 46;
        return (
          <div className={`gal-row is-${r.fit} n${r.ids.length}`} key={r.ids.join()}>
            {r.ids.map((id) => {
              const a = asset(id);
              return (
                <figure key={id} style={{ "--ratio": a.ratio } as CSSProperties} className={a.ratio > 1 ? "is-land" : ""}>
                  <button className="shot" type="button" aria-label={`${t.tower.open}: ${a.alt[lang]}`} onClick={(e) => { opener.current = e.currentTarget; setOpen(ids.indexOf(id)); }}>
                    <Photo shot={id} tone={tone} alt="" sizes={`(min-width: 900px) ${Math.round((share * a.ratio) / sum)}vw, ${r.ids.length > 1 && a.ratio < 1 ? 50 : 100}vw`} />
                  </button>
                  <figcaption>{pick(a.alt)}</figcaption>
                </figure>
              );
            })}
          </div>
        );
      })}
      <Lightbox ids={ids} open={open} onClose={() => { setOpen(null); opener.current?.focus({ preventScroll: true }); }} />
    </div>
  );
}
