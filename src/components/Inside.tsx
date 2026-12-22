import { useRef } from "react";
import { useI18n } from "../lib/i18n";
import Photo from "./Photo";

const ROOMS = ["salwa-tower/ig-lift-lobby", "pearl-towers/ig-office", "salwa-tower/ig-lobby", "pearl-towers/interior-reception", "downtown-tower/exterior-terrace-signage", "pearl-towers/ig-boardroom", "pearl-towers/ig-lobby-wide"];

/** Where the page turns to colour: the rooms. A strip that moves with a finger, a trackpad, the keyboard or by dragging. */
export default function Inside() {
  const { t } = useI18n(), h = t.home;
  const strip = useRef<HTMLDivElement>(null), drag = useRef<{ x: number; l: number } | null>(null);
  return (
    <section className="inside on-ink" aria-labelledby="inside-h">
      <header className="wrap inside-head"><h2 id="inside-h" className="display h2">{h.insideTitle}</h2><p>{h.insideBody}</p></header>
      <div className="strip" ref={strip} tabIndex={0} role="group" aria-label={h.insideTitle}
        onPointerDown={(e) => { if (e.pointerType !== "mouse") return; drag.current = { x: e.clientX, l: strip.current!.scrollLeft }; strip.current!.classList.add("is-drag"); strip.current!.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current) strip.current!.scrollLeft = drag.current.l - (e.clientX - drag.current.x) * 1.15; }}
        onPointerUp={() => { drag.current = null; strip.current!.classList.remove("is-drag"); }} onPointerCancel={() => { drag.current = null; strip.current!.classList.remove("is-drag"); }}>
        {ROOMS.map((id) => <Photo key={id} shot={id} tone="colour" sizes="(min-width: 900px) 40vh, 68vw" />)}
      </div>
      <div className="wrap why">
        <h2 className="display h3">{h.whyTitle}</h2>
        <dl>{t.why.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      </div>
    </section>
  );
}
