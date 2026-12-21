import { useEffect, useRef, useState } from "react";
import { useI18n } from "../lib/i18n";
import { asset } from "../lib/media";
import { lockScroll } from "../lib/motion";
import Picture from "./Picture";

/** Layout-aware gallery: the composition is chosen per property from the photographs that actually exist. */
export default function Gallery({ ids, layout }: { ids: string[]; layout: string }) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open !== null && !d.open) { d.showModal(); lockScroll(true); }
    if (open === null && d.open) { d.close(); }
  }, [open]);

  const close = () => { setOpen(null); lockScroll(false); opener.current?.focus(); };
  const step = (n: number) => setOpen((i) => (i === null ? i : (i + n + ids.length) % ids.length));

  return (
    <>
      <ul className={`gallery gallery-${layout}`} data-count={ids.length}>
        {ids.map((id, i) => {
          const a = asset(id);
          return (
            <li key={id} className={`gallery-item is-${a.ratio > 1 ? "land" : a.ratio > 0.6 ? "port" : "tall"} is-${a.kind}`}>
              <button className="gallery-btn" onClick={(e) => { opener.current = e.currentTarget; setOpen(i); }} aria-label={a.alt[lang]}>
                <Picture id={id} sizes="(min-width: 900px) 32vw, 86vw" style={{ aspectRatio: String(Math.max(a.ratio, 0.5)) }} />
              </button>
              <p className="gallery-cap"><span className="num">{String(i + 1).padStart(2, "0")}</span> {a.alt[lang]}</p>
            </li>
          );
        })}
      </ul>
      <p className="gallery-note muted">{t.tower.photoNote} {ids.some((id) => asset(id).origin) && t.tower.igNote}</p>
      <dialog ref={dialog} className="lightbox" onClose={close} onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") step(lang === "ar" ? -1 : 1); if (e.key === "ArrowLeft") step(lang === "ar" ? 1 : -1); }}>
        {open !== null && (
          <figure>
            <Picture key={ids[open]} id={ids[open]} sizes="92vw" eager className="lightbox-pic" style={{ aspectRatio: String(asset(ids[open]).ratio) }} />
            <figcaption>
              <span><span className="num">{open + 1} / {ids.length}</span> · {asset(ids[open]).alt[lang]}</span>
              <span className="lightbox-ctrl">
                {ids.length > 1 && <><button onClick={() => step(-1)} aria-label="Previous">←</button><button onClick={() => step(1)} aria-label="Next">→</button></>}
                <button onClick={close} autoFocus>{t.nav.close} ✕</button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
