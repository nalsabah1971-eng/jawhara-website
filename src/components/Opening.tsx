import { useI18n } from "../lib/i18n";
import Ask from "./Ask";
import Go from "./Go";
import Photo from "./Photo";
import { Arrow } from "./Bits";

const SLUG = "al-jawhara-tower";
/** One photograph for wide screens and one for tall ones, each with the whole tower and its crown in view. */
const SHOT = { id: `${SLUG}/photo-avenue`, focus: "50% 0%", m: `riwaq/${SLUG}`, mf: "43% 0%" };
/** Enlarged a little from the side of the text, which moves the building (and its signs) clear of the headline on wide screens. */
const NEAR = { en: 1.22, ar: 1.4 };

/** The first screen: one tower, one line, one thing to press. It stays still; the towers are chosen just below (Towers.tsx). */
export default function Opening() {
  const { t, href, lang } = useI18n(), h = t.home;
  return (
    <section className="op" data-place="opening" aria-label={`${h.h1a} ${h.h1b}`}>
      <div className="op-film"><div className="op-cam" style={{ "--near": NEAR[lang] } as React.CSSProperties}><Photo shot={SHOT} fill={{ w: 100, h: 100 }} eager /></div></div>
      <div className="op-shade" />
      <div className="op-in">
        <h1 className="display op-h1"><span className="ln"><span className="ln-i">{h.h1a}</span></span> <span className="ln"><span className="ln-i">{h.h1b}</span></span></h1>
        <p className="op-sub">{h.sub}</p>
        <div className="op-do"><Ask className="btn is-big">{t.tower.wa}</Ask><Go className="more ulink" to={href("/portfolio")}>{h.explore}<Arrow /></Go></div>
      </div>
    </section>
  );
}
