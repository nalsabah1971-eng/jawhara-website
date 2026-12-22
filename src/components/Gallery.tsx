import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Row } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { asset } from "../lib/media";
import { lockScroll } from "../lib/motion";
import Photo from "./Photo";

/** Photographs set in rows of equal height, each one whole. Prints open full size in colour. */
export default function Gallery({ rows, tone }: { rows: Row[]; tone: "silver" | "colour" }) {
  const { t, lang } = useI18n(), g = t.tower;
  const ids = rows.flatMap((r) => r.ids);
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null), opener = useRef<HTMLElement | null>(null), touch = useRef(0);

  useEffect(() => {
    const d = dialog.current; if (!d) return;
    if (open !== null && !d.open) { d.showModal(); lockScroll(true); }
    if (open === null && d.open) d.close();
  }, [open]);
  const close = () => { setOpen(null); lockScroll(false); opener.current?.focus(); };
  const step = (n: number) => setOpen((i) => (i === null ? i : (i + n + ids.length) % ids.length));
  const fwd = lang === "ar" ? -1 : 1;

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
                  <button className="shot" type="button" aria-label={`${g.open}: ${a.alt[lang]}`} onClick={(e) => { opener.current = e.currentTarget; setOpen(ids.indexOf(id)); }}>
                    <Photo shot={id} tone={tone} alt="" sizes={`(min-width: 900px) ${Math.round((share * a.ratio) / sum)}vw, ${r.ids.length > 1 && a.ratio < 1 ? 50 : 100}vw`} />
                  </button>
                  <figcaption>{a.alt[lang]}</figcaption>
                </figure>
              );
            })}
          </div>
        );
      })}
      <dialog ref={dialog} className="lightbox" aria-label={g.gallery} onClose={close} onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) step(d < 0 ? fwd : -fwd); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") step(fwd); if (e.key === "ArrowLeft") step(-fwd); }}>
        {open !== null && (
          <figure>
            <Photo key={ids[open]} shot={ids[open]} tone="colour" sizes="92vw" className="lightbox-pic" style={{ "--ratio": asset(ids[open]).ratio } as CSSProperties} />
            <figcaption>
              <span>{asset(ids[open]).alt[lang]}</span>
              <span className="lightbox-ctrl">
                {ids.length > 1 && <><span className="num">{open + 1} / {ids.length}</span><button type="button" onClick={() => step(-1)}>{g.prevPhoto}</button><button type="button" onClick={() => step(1)}>{g.nextPhoto}</button></>}
                <button type="button" onClick={close} autoFocus>{t.nav.close}</button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </div>
  );
}
