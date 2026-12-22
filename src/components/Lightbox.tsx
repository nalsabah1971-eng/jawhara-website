import { useEffect, useRef, useState, type CSSProperties } from "react";
import { bySlug } from "../data/properties";
import { useI18n } from "../lib/i18n";
import { asset } from "../lib/media";
import { lockScroll, prefersReducedMotion } from "../lib/motion";
import Go from "./Go";
import Photo from "./Photo";
import { Arrow } from "./Bits";

/** The tower a photograph belongs to. The two Pearl towers share one set, so theirs leads to the first of them. */
const towerOf = (id: string) => { const s = id.split("/")[0]; return bySlug(s === "pearl-towers" ? "pearl-tower-1" : s); };

/** Photographs full size, in colour, side by side: swipe, scroll, arrow keys or buttons. The caption says what is shown and where. */
export default function Lightbox({ ids, open, onClose }: { ids: string[]; open: number | null; onClose: () => void }) {
  const { t, lang, pick, href } = useI18n(), g = t.tower;
  const dialog = useRef<HTMLDialogElement>(null), track = useRef<HTMLDivElement>(null), [at, setAt] = useState(0);
  const sign = lang === "ar" ? -1 : 1, many = ids.length > 1;

  useEffect(() => {
    const d = dialog.current; if (!d) return;
    if (open !== null && !d.open) { d.showModal(); lockScroll(true); setAt(open); const el = track.current!; el.scrollTo({ left: sign * open * el.clientWidth, behavior: "instant" }); }
    if (open === null && d.open) d.close();
  }, [open, sign]);
  useEffect(() => () => lockScroll(false), []);
  useEffect(() => { // turning a phone keeps the photograph in view
    if (open === null) return;
    const el = track.current!, on = () => el.scrollTo({ left: sign * Number(el.dataset.at) * el.clientWidth, behavior: "instant" });
    addEventListener("resize", on); return () => removeEventListener("resize", on);
  }, [open, sign]);
  const step = (n: number) => { const el = track.current!, i = Math.max(0, Math.min(ids.length - 1, at + n)); el.scrollTo({ left: sign * i * el.clientWidth, behavior: prefersReducedMotion() ? "instant" : "smooth" }); };
  const p = towerOf(ids[at] ?? ids[0]), a = asset(ids[at] ?? ids[0]);

  return (
    <dialog ref={dialog} className="lightbox" aria-label={g.gallery} data-lenis-prevent
      onClose={() => { lockScroll(false); onClose(); }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); step(sign); } if (e.key === "ArrowLeft") { e.preventDefault(); step(-sign); } }}>
      {open !== null && <>
        <div className="lb-top"><span className="num" aria-live="polite">{many && <bdi dir="ltr">{(at + 1).toLocaleString(lang === "ar" ? "ar-KW-u-nu-arab" : "en")} / {ids.length.toLocaleString(lang === "ar" ? "ar-KW-u-nu-arab" : "en")}</bdi>}</span><button type="button" autoFocus onClick={() => dialog.current?.close()}>{t.nav.close}</button></div>
      </>}
      <div className="lb-track" ref={track} data-at={at} onScroll={(e) => { const el = e.currentTarget; setAt(Math.max(0, Math.min(ids.length - 1, Math.round(Math.abs(el.scrollLeft) / Math.max(1, el.clientWidth))))); }} onClick={(e) => { if (!(e.target as Element).closest("picture")) dialog.current?.close(); }}>
        {ids.map((id, i) => (
          <div className="lb-item" key={id} aria-hidden={i !== at}>
            {open !== null && Math.abs(i - at) < 3 && <Photo shot={id} tone="colour" sizes={`min(100vw, ${Math.round(84 * asset(id).ratio)}vh)`} eager={i === at} style={{ "--ratio": asset(id).ratio } as CSSProperties} />}
          </div>
        ))}
      </div>
      <div className="lb-foot">
        <p>{pick(a.alt)}</p>
        {p && <Go className="more" to={href(`/towers/${p.slug}`)} onClick={() => dialog.current?.close()}>{pick(p.name)}<Arrow /></Go>}
        {many && <div className="lb-ctl"><button type="button" aria-label={g.prevPhoto} disabled={at === 0} onClick={() => step(-1)}><span className="is-back"><Arrow /></span></button><button type="button" aria-label={g.nextPhoto} disabled={at === ids.length - 1} onClick={() => step(1)}><Arrow /></button></div>}
      </div>
    </dialog>
  );
}
