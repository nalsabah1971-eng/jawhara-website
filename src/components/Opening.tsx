import type { CSSProperties } from "react";
import { bySlug } from "../data/properties";
import { riwaq, riwaqPhoto } from "../data/riwaq";
import { stages } from "../data/stages";
import { useI18n } from "../lib/i18n";
import Ask from "./Ask";
import Bay from "./Bay";
import Go from "./Go";
import { Arrow } from "./Bits";

/** Four and three on tall screens, seven side by side on wide ones; the tallest signs apart from each other. */
const ORDER = ["al-jawhara-tower", "shaikha-tower", "downtown-tower", "pearl-tower-1", "silk-tower", "salwa-tower", "pearl-tower-2"];

/** The first screen: all seven towers, each whole, standing still side by side; the words and the one thing to press stand below them, never on a building. */
export default function Opening() {
  const { t, href, pick } = useI18n(), h = t.home;
  return (
    <section className="op" data-place="opening" aria-label={`${h.h1a} ${h.h1b}`}>
      <div className="op-in">
        <h1 className="display op-h1"><span className="ln"><span className="ln-i">{h.h1a}</span></span> <span className="ln"><span className="ln-i">{h.h1b}</span></span></h1>
        <div className="op-side">
          <p className="op-sub">{h.sub}</p>
          <div className="op-do"><Ask className="btn is-big">{t.tower.wa}</Ask><Go className="more ulink" to={href("/portfolio")}>{h.explore}<Arrow /></Go></div>
        </div>
      </div>
      <div className="op-wall">
        {ORDER.map((slug, i) => (
          <Go key={slug} className="op-bay" style={{ "--i": i } as CSSProperties} to={href(`/towers/${slug}`)} aria-label={`${h.enter}: ${pick(bySlug(slug)!.name)}`}>
            <span className="op-w"><Bay id={riwaqPhoto(slug)} axis={riwaq.find((r) => r.slug === slug)!.axis} h="62vh" eager /></span>
            <span className="op-n">{pick(stages[slug].name)}</span>
          </Go>
        ))}
      </div>
    </section>
  );
}
