import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { View } from "../data/stages";
import { views as names } from "../data/views";
import { useI18n } from "../lib/i18n";
import { asset } from "../lib/media";
import { useRail } from "../lib/rail";
import { track } from "../lib/track";
import { Arrows } from "./Bits";
import Film from "./Film";
import Lightbox from "./Lightbox";
import Photo from "./Photo";

/** Everything there is to see of a tower, in two rows: outside, opened by its film, and inside. All in sight or a swipe away; a press shows a photograph whole. */
export default function Gallery({ slug, name, views, shared }: { slug: string; name: string; views: View[]; shared?: string }) {
  const { t, pick } = useI18n(), x = t.tower, [zoom, setZoom] = useState<number | null>(null), opener = useRef<HTMLElement | null>(null);
  const card = (v: View) => {
    const a = asset(v.id), i = views.indexOf(v);
    return (
      <li key={v.id} style={{ "--r": a.ratio } as CSSProperties}>
        <button type="button" className="shot" aria-label={`${x.open}: ${pick(a.alt)}`} onClick={(e) => { opener.current = e.currentTarget; setZoom(i); track("tower_view", { tower: slug, view: v.at }); }}>
          <Photo shot={v.id} tone="colour" alt="" style={{ aspectRatio: "auto" }} sizes={`(max-width: 599.98px) 84vw, ${Math.round(62 * a.ratio)}vh`} />
        </button>
        <p className="gal-at">{pick(names[v.at])}</p><p className="gal-alt">{pick(a.alt)}</p>
      </li>
    );
  };
  const out = views.filter((v) => !v.inside), rooms = views.filter((v) => v.inside);
  return (
    <section className="gal" aria-label={x.gallery}>
      <Row id="out" title={x.outside}>
        <li className="is-film" style={{ "--r": 0.5625 } as CSSProperties}><Film name={slug} label={`${t.film.of} ${name}`} /><p className="gal-at">{t.film.name}</p><p className="gal-alt">{name}</p></li>
        {out.map(card)}
      </Row>
      {rooms.length > 0 && <Row id="in" title={x.inside} note={shared}>{rooms.map(card)}</Row>}
      <Lightbox ids={views.map((v) => v.id)} open={zoom} onClose={() => { setZoom(null); opener.current?.focus({ preventScroll: true }); }} />
    </section>
  );
}

function Row({ id, title, note, children }: { id: string; title: string; note?: string; children: ReactNode }) {
  const { t } = useI18n(), row = useRail(id);
  return (
    <div className="gal-r">
      <div className="gal-head"><div><h2 id={`gal-${id}`} className="display h2">{title}</h2>{note && <p>{note}</p>}</div><Arrows {...row} back={t.tower.prevPhoto} next={t.tower.nextPhoto} /></div>
      <ul className="gal-row" ref={row.rail} aria-labelledby={`gal-${id}`}>{children}</ul>
    </div>
  );
}
