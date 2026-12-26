import type { ReactNode } from "react";
import { properties } from "../data/properties";
import { riwaq, riwaqPhoto } from "../data/riwaq";
import { districts } from "../data/site";
import { useI18n } from "../lib/i18n";
import { asset } from "../lib/media";
import { setNeed, useNeed, type Need } from "../lib/need";
import { useRail } from "../lib/rail";
import { free, unitsFor, useInventory } from "../lib/units";
import Ask from "./Ask";
import Bay from "./Bay";
import BriefLine from "./BriefLine";
import Go from "./Go";
import { Arrows } from "./Bits";

let kept = ""; // the tower at the start of the row, for a change of language and for coming back

/** What the choice comes to, in words that are true without a list of free units: which towers have this kind of space, and where. */
export function Result({ need, n, children }: { need: Need; n: number; children?: ReactNode }) {
  const { t, pick } = useI18n(), f = t.home.find;
  return <p className="fd-n" aria-live="polite"><b>{n ? f.result(n, need.space ? f.offers[need.space] : "", need.district ? pick(districts[need.district]) : "") : t.leasing.none}</b> {n > 0 && (need.area ? f.size(need.area) : f.plain)}{children}</p>;
}

/**
 * The space finder and the seven towers in one place. The sentence says what is needed; below it stand the towers that offer it, side by side:
 * photograph, name, district and the way to ask, with nothing to open first. The row is swiped, scrolled, or moved with the two arrows.
 */
export default function Towers() {
  const { t, pick, href, lang } = useI18n(), f = t.home.find, { need, matches } = useNeed(), inv = useInventory();
  const fit = unitsFor(free(inv.units), need), shown = matches.length ? matches : properties, key = shown.map((p) => p.slug).join();

  const row = useRail(key, () => kept, (slug) => { kept = slug; });

  return (
    <section className="fd" id="towers" aria-labelledby="fd-h" data-place="finder">
      <div className="fd-head">
        <div>
          <h2 id="fd-h" className="fd-h">{f.title}</h2>
          <BriefLine need={need} onNeed={setNeed} />
          <Result need={need} n={matches.length}>{fit.length > 0 && <> <Go className="ulink" to={href("/leasing")}>{t.units.title}: {t.units.count(fit.length)}</Go></>}</Result>
        </div>
        <Arrows {...row} back={f.back} next={f.next} />
      </div>
      <ul className="fd-row" ref={row.rail} aria-label={f.list}>
        {shown.map((p) => { const name = pick(p.name), to = href(`/towers/${p.slug}`); return (
          <li key={p.slug} data-slug={p.slug}>
            <Go className="fd-pic" to={to} tabIndex={-1} aria-hidden="true"><Bay id={riwaqPhoto(p.slug)} axis={riwaq.find((r) => r.slug === p.slug)!.axis} h="27rem" mh="24rem" alt={asset(riwaqPhoto(p.slug)).alt[lang]} /></Go>
            <h3 className="display fd-name"><Go to={to}>{name}</Go></h3>
            <p className="fd-at">{pick(districts[p.district])}</p>
            <p className="fd-tag">{pick(p.tagline)}</p>
            <Ask towers={[p.slug]} label={`${t.tower.wa}: ${name}`}>{t.tower.wa}</Ask>
          </li>
        ); })}
      </ul>
    </section>
  );
}
