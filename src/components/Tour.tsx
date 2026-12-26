import { useRef, useState } from "react";
import film from "../data/film.json";
import { bySlug } from "../data/properties";
import { stages } from "../data/stages";
import { districts } from "../data/site";
import { useI18n } from "../lib/i18n";
import Ask from "./Ask";
import Film, { type Reel } from "./Film";
import Go from "./Go";
import { Arrow } from "./Bits";

/** The film of the seven towers. Beside it stands the tower on the screen at that moment, with the way to ask about it; a name goes to its part of the film. */
export default function Tour() {
  const { t, pick, href } = useI18n(), [on, setOn] = useState(0), reel = useRef<Reel>(null), slug = film.chapters[on].slug, p = bySlug(slug)!;
  return (
    <section className="tour" aria-labelledby="tour-h">
      <Film ref={reel} name="towers" label={t.film.title} onTime={(at) => { let i = film.chapters.length - 1; while (i && film.chapters[i].at > at + 0.2) i--; setOn(i); }} />
      <div className="tour-side">
        <h2 id="tour-h" className="display h2">{t.film.title}</h2>
        <p>{t.film.body}</p>
        <ul>{film.chapters.map((c, i) => <li key={c.slug}><button type="button" className="display" aria-current={i === on} onClick={() => { setOn(i); reel.current!.seek(c.at); }}>{pick(stages[c.slug].name)}</button></li>)}</ul>
        <div className="tour-now">
          <p><b>{pick(p.name)}</b>{pick(districts[p.district])}</p>
          <Ask towers={[slug]} label={`${t.tower.wa}: ${pick(p.name)}`}>{t.tower.wa}</Ask>
          <Go className="more ulink" to={href(`/towers/${slug}`)}>{t.home.enter}<Arrow /></Go>
        </div>
      </div>
    </section>
  );
}
