import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useI18n } from "../lib/i18n";
import { asset } from "../lib/media";
import { prefersReducedMotion } from "../lib/motion";
import Lightbox from "./Lightbox";
import Photo from "./Photo";
import { Arrow } from "./Bits";

const ROOMS = ["salwa-tower/ig-reception", "pearl-towers/ig-executive", "pearl-towers/interior-reception", "pearl-towers/ig-office-view", "pearl-towers/ig-kuwait-relief", "pearl-towers/ig-boardroom", "salwa-tower/ig-lift-lobby", "pearl-towers/ig-reception-desk"];

/** Where the page turns to colour: the rooms. A strip that moves with a finger, a trackpad, the keyboard, the arrows or by dragging; a photograph opens full size. */
export default function Inside() {
  const { t, lang, pick } = useI18n(), h = t.home;
  const strip = useRef<HTMLDivElement>(null), drag = useRef<{ x: number; l: number; far: boolean } | null>(null), dragged = useRef(false), opener = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState<number | null>(null), [ends, setEnds] = useState([true, false]);
  const measure = () => { const s = strip.current; if (s) { const x = Math.abs(s.scrollLeft); setEnds((e) => { const n = [x < 8, x > s.scrollWidth - s.clientWidth - 8]; return n[0] === e[0] && n[1] === e[1] ? e : n; }); } };
  useEffect(measure, [lang]);
  const move = (n: number) => { const s = strip.current!; s.scrollBy({ left: n * s.clientWidth * 0.6 * (lang === "ar" ? -1 : 1), behavior: prefersReducedMotion() ? "instant" : "smooth" }); };
  const drop = () => { drag.current = null; strip.current!.classList.remove("is-drag"); };
  return (
    <section className="inside on-ink" aria-labelledby="inside-h">
      <header className="wrap inside-head"><h2 id="inside-h" className="display h2">{h.insideTitle}</h2><p>{h.insideBody}</p>
        <div className="lb-ctl"><button type="button" aria-label={t.tower.prevPhoto} disabled={ends[0]} onClick={() => move(-1)}><span className="is-back"><Arrow /></span></button><button type="button" aria-label={t.tower.nextPhoto} disabled={ends[1]} onClick={() => move(1)}><Arrow /></button></div>
      </header>
      <div className="strip" ref={strip} role="group" aria-label={h.insideTitle} onScroll={measure}
        onPointerDown={(e) => { dragged.current = false; if (e.pointerType === "mouse" && e.button === 0) drag.current = { x: e.clientX, l: strip.current!.scrollLeft, far: false }; }}
        onPointerMove={(e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x; if (!d.far && Math.abs(dx) > 6) { d.far = dragged.current = true; strip.current!.classList.add("is-drag"); strip.current!.setPointerCapture(e.pointerId); } if (d.far) strip.current!.scrollLeft = d.l - dx * 1.15; }}
        onPointerUp={drop} onPointerCancel={drop}>
        {ROOMS.map((id, i) => (
          <figure key={id} style={{ "--r": asset(id).ratio } as CSSProperties}>
            <button type="button" className="shot" aria-label={`${t.tower.open}: ${asset(id).alt[lang]}`} onClick={(e) => { if (dragged.current) return; opener.current = e.currentTarget; setOpen(i); }}><Photo shot={id} alt="" sizes="(min-width: 900px) 40vh, 68vw" /></button>
            <figcaption>{pick(asset(id).alt)}</figcaption>
          </figure>
        ))}
      </div>
      <Lightbox ids={ROOMS} open={open} onClose={() => { setOpen(null); opener.current?.focus({ preventScroll: true }); }} />
      <div className="wrap why">
        <h2 className="display h3">{h.whyTitle}</h2>
        <dl>{t.why.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      </div>
    </section>
  );
}
