import { useEffect, useRef, useState, type ReactNode } from "react";
import { properties } from "../data/properties";
import { riwaq, riwaqPhoto } from "../data/riwaq";
import { districts } from "../data/site";
import { useI18n } from "../lib/i18n";
import { asset } from "../lib/media";
import { prefersReducedMotion } from "../lib/motion";
import { setNeed, useNeed, type Need } from "../lib/need";
import { free, unitsFor, useInventory } from "../lib/units";
import Ask from "./Ask";
import Bay from "./Bay";
import BriefLine from "./BriefLine";
import Go from "./Go";
import { Arrow } from "./Bits";

let kept = ""; // the tower at the start of the row, for a change of language and for coming back

/** What the choice comes to, in words that are true without a list of free units: which towers have this kind of space, and where. */
export function Result({ need, n, children }: { need: Need; n: number; children?: ReactNode }) {
  const { t, pick } = useI18n(), f = t.home.find;
  return <p className="fd-n" aria-live="polite"><b>{n ? f.result(n, need.space ? f.offers[need.space] : "", need.district ? pick(districts[need.district]) : "") : t.leasing.none}</b> {n > 0 && (need.area ? f.size(need.area) : f.plain)}{children}</p>;
}

/**
 * The space finder and the seven towers in one place. The sentence says what is needed; below it stand the towers that offer it, in colour, side by side:
 * photograph, name, district and the way to ask, with nothing to open first. The row is swiped, scrolled, or moved with the two arrows.
 */
export default function Towers() {
  const { t, pick, href, lang } = useI18n(), f = t.home.find, { need, matches } = useNeed(), inv = useInventory();
  const rail = useRef<HTMLUListElement>(null), [end, setEnd] = useState<[boolean, boolean]>([true, false]);
  const fit = unitsFor(free(inv.units), need), shown = matches.length ? matches : properties, key = shown.map((p) => p.slug).join();

  /** How far a card stands from the start of the row, whichever way the page reads. */
  const off = (li: Element) => { const a = rail.current!.getBoundingClientRect(), b = li.getBoundingClientRect(), pad = parseFloat(getComputedStyle(rail.current!).paddingInlineStart); return lang === "ar" ? b.right - a.right + pad : b.left - a.left - pad; };
  const move = (d: number) => {
    const el = rail.current!, w = el.children[1] ? Math.abs(off(el.children[1]) - off(el.children[0])) : el.clientWidth;
    el.scrollBy({ left: d * (lang === "ar" ? -1 : 1) * w * Math.max(1, Math.floor(el.clientWidth / w) - 1), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };
  useEffect(() => { // where the row was, or its start when the towers in it have changed
    const el = rail.current!, li = kept && el.querySelector(`[data-slug="${kept}"]`);
    el.scrollLeft = 0; if (li) el.scrollBy({ left: off(li), behavior: "instant" });
    let id = 0;
    const read = () => { id = 0; const x = Math.abs(el.scrollLeft), max = el.scrollWidth - el.clientWidth; setEnd([x < 8, x > max - 8]); kept = x < 8 ? "" : ([...el.children].find((c) => Math.abs(off(c)) < c.clientWidth / 2) as HTMLElement | undefined)?.dataset.slug ?? ""; };
    const on = () => { id ||= requestAnimationFrame(read); };
    read(); el.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    // The rest of the row is fetched as soon as the visitor moves down from the first screen, so that no card is empty when it is swiped in.
    const fetchAll = () => el.querySelectorAll("img").forEach((i) => { i.loading = "eager"; });
    if (window.scrollY > 0) fetchAll(); else window.addEventListener("scroll", fetchAll, { passive: true, once: true });
    return () => { cancelAnimationFrame(id); window.removeEventListener("scroll", fetchAll); el.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [key, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="fd" id="towers" aria-labelledby="fd-h" data-place="finder">
      <div className="fd-head">
        <div>
          <h2 id="fd-h" className="fd-h">{f.title}</h2>
          <BriefLine need={need} onNeed={setNeed} />
          <Result need={need} n={matches.length}>{fit.length > 0 && <> <Go className="ulink" to={href("/leasing")}>{t.units.title}: {t.units.count(fit.length)}</Go></>}</Result>
        </div>
        {!(end[0] && end[1]) && <div className="fd-go"><button type="button" className="is-back" disabled={end[0]} aria-label={f.back} onClick={() => move(-1)}><Arrow /></button><button type="button" disabled={end[1]} aria-label={f.next} onClick={() => move(1)}><Arrow /></button></div>}
      </div>
      <ul className="fd-row" ref={rail} aria-label={f.list}>
        {shown.map((p) => { const name = pick(p.name), to = href(`/towers/${p.slug}`); return (
          <li key={p.slug} data-slug={p.slug}>
            <Go className="fd-pic" to={to} tabIndex={-1} aria-hidden="true"><Bay id={riwaqPhoto(p.slug)} axis={riwaq.find((r) => r.slug === p.slug)!.axis} tone="colour" h="27rem" mh="24rem" alt={asset(riwaqPhoto(p.slug)).alt[lang]} /></Go>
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
