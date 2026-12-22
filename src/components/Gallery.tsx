import { useEffect, useRef, useState } from "react";
import type { Row } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { asset, pub } from "../lib/media";
import { lockScroll } from "../lib/motion";
import { loopFor } from "../lib/video";
import Picture from "./Picture";
import VideoLoop from "./VideoLoop";

/** The photographs of one tower, composed row by row in data/stages.ts. Every photograph opens full size. */
export default function Gallery({ rows }: { rows: Row[] }) {
  const { t, lang } = useI18n();
  const ids = rows.filter((r) => r.kind !== "film").flatMap((r) => r.ids);
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const touch = useRef(0);

  useEffect(() => {
    const d = dialog.current; if (!d) return;
    if (open !== null && !d.open) { d.showModal(); lockScroll(true); }
    if (open === null && d.open) d.close();
  }, [open]);
  const close = () => { setOpen(null); lockScroll(false); opener.current?.focus(); };
  const step = (n: number) => setOpen((i) => (i === null ? i : (i + n + ids.length) % ids.length));
  const fwd = lang === "ar" ? -1 : 1;

  const photo = (id: string, sizes: string, fill?: string) => {
    const a = asset(id);
    return (
      <figure key={id} className={a.ratio > 1 ? "is-land" : ""}>
        <button className="shot" onClick={(e) => { opener.current = e.currentTarget; setOpen(ids.indexOf(id)); }}>
          {fill ? <Picture id={id} fill sizes="100vw" focus={fill} /> : <Picture id={id} sizes={sizes} />}
        </button>
        <figcaption>{a.alt[lang]}</figcaption>
      </figure>
    );
  };

  return (
    <div className="gal">
      {rows.map((r, i) => {
        if (r.kind === "film") {
          const clip = loopFor(r.ids[0]);
          return clip && (
            <div className="gal-row gal-film" key={i}>
              <div className="shot gal-film-frame"><img src={`${pub(clip.base)}-poster.webp`} alt="" loading="lazy" /><VideoLoop name={r.ids[0]} /></div>
              <p className="gal-film-cap"><span className="display">{t.tower.filmed}</span></p>
            </div>
          );
        }
        return <div className={`gal-row gal-${r.kind} ${r.ids.every((id) => asset(id).ratio > 1) ? "all-land" : ""}`} key={i}>{r.ids.map((id) => photo(id, r.kind === "trio" ? "(min-width: 900px) 30vw, 60vw" : "(min-width: 900px) 42vw, 92vw", r.kind === "bleed" ? r.focus : undefined))}</div>;
      })}
      <dialog ref={dialog} className="lightbox" aria-label={t.tower.gallery} onClose={close} onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) step(d < 0 ? fwd : -fwd); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") step(fwd); if (e.key === "ArrowLeft") step(-fwd); }}>
        {open !== null && (
          <figure>
            <Picture key={ids[open]} id={ids[open]} sizes="92vw" eager className="lightbox-pic" style={{ aspectRatio: String(asset(ids[open]).ratio) }} />
            <figcaption>
              <span>{asset(ids[open]).alt[lang]}</span>
              <span className="lightbox-ctrl">
                <span className="num">{open + 1} / {ids.length}</span>
                <button onClick={() => step(-1)}>{t.tower.prevPhoto}</button><button onClick={() => step(1)}>{t.tower.nextPhoto}</button>
                <button onClick={close} autoFocus>{t.nav.close}</button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </div>
  );
}
