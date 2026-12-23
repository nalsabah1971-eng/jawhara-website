import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { districts, site } from "../data/site";
import { stages } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { MQ, scrollToEl, useGsap } from "../lib/motion";
import { setNeed, setTowers, useNeedInAddress } from "../lib/need";
import { useNeedMessage } from "../lib/need-message";
import { settle } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import { track } from "../lib/track";
import { free, unitsFor, useInventory } from "../lib/units";
import { waLink } from "../lib/wa";
import BriefLine from "../components/BriefLine";
import Compare from "../components/Compare";
import EnquiryForm from "../components/EnquiryForm";
import Go from "../components/Go";
import Photo from "../components/Photo";
import Units from "../components/Units";
import { Arrow, Ltr } from "../components/Bits";

/** Say what is needed, keep the towers that fit, send it. */
export default function Leasing() {
  const { t, pick, lang, href } = useI18n(), l = t.leasing;
  const { need, towers, matches } = useNeedInAddress();
  const { hash } = useLocation();
  const msg = useNeedMessage(need, towers);
  useSeo({ ...t.seo.leasing, image: pub("/og/home.jpg") });
  useEffect(() => { if (hash === "#brief") { const id = setTimeout(() => scrollToEl("#brief"), 450); return () => clearTimeout(id); } }, [hash]);
  const { units, updated } = useInventory(), live = free(units).length > 0;
  const fit = unitsFor(units, need).filter((u) => matches.some((p) => p.slug === u.tower)), perTower = (slug: string) => fit.filter((u) => u.tower === slug).length;
  const scope = useGsap<HTMLDivElement>(({ mm }) => { mm.add(MQ.motion, () => { settle(".enq-head > *"); }); }, [lang]);
  const toggle = (slug: string) => { if (!towers.includes(slug)) track("property_select", { tower: slug }); setTowers(towers.includes(slug) ? towers.filter((s) => s !== slug) : [...towers, slug]); };

  return (
    <div ref={scope}>
      <section className="ls wrap">
        <header className="ls-head">
          <h1 className="ls-h1"><span className="ln"><span className="ln-i">{l.title}</span></span></h1>
          <BriefLine need={need} onNeed={setNeed} onEnter={() => scrollToEl(".ls-pick", -90)} />
        </header>
        <fieldset className="ls-pick">
          <legend aria-live="polite"><span className="display">{matches.length ? l.towersTitle(matches.length) : l.none}</span>{matches.length > 0 && <span className="ls-match">{live ? l.matchLive : l.match}</span>}</legend>
          <ul>
            {matches.map((p) => {
              const on = towers.includes(p.slug), m = stages[p.slug].scene.main;
              return (
                <li key={p.slug} className={on ? "is-on" : ""}>
                  <label>
                    <input type="checkbox" checked={on} onChange={() => toggle(p.slug)} aria-label={`${l.addTower}: ${pick(p.name)}`} />
                    <span className="ls-pic"><Photo shot={{ id: m.m ?? m.id, focus: "50% 30%" }} fill={{ w: 25, h: 50, mw: 50, mh: 30 }} alt="" /><i className="ls-tick" aria-hidden="true" /></span>
                    <span className="ls-name display">{pick(stages[p.slug].name)}</span>
                    <span className="ls-info">{pick(districts[p.district])}</span>
                    {perTower(p.slug) > 0 && <span className="ls-free">{t.units.title}: {t.units.count(perTower(p.slug))}</span>}
                    <span className="ls-state" aria-hidden="true">{on ? l.added : l.addTower}</span>
                  </label>
                  <Go className="ls-view" to={href(`/towers/${p.slug}`)} aria-label={`${t.home.enter}: ${pick(p.name)}`}>{t.home.enter}</Go>
                </li>
              );
            })}
          </ul>
          <div className={`ls-next ${towers.length ? "is-on" : ""}`}>
            <p aria-live="polite">{l.selected(towers.length)}<br /><span className="muted">{l.confirm}</span></p>
            <div>{towers.length > 1 && <button type="button" className="btn ghost" onClick={() => scrollToEl("#compare", -90)}>{t.compare.go}</button>}
              <button type="button" className="btn" onClick={() => scrollToEl("#brief")}>{l.cont}<Arrow /></button>
              {site.whatsapp.enabled && <a className="btn ghost" href={waLink(msg)} target="_blank" rel="noopener noreferrer">{t.home.leaseWa}</a>}</div>
          </div>
        </fieldset>
      </section>

      {live && (
        <section className="ls-units wrap" id="units" aria-labelledby="un-h">
          <header><h2 id="un-h" className="display h2">{t.units.title}</h2><p>{fit.length ? t.units.lede : t.units.none}{updated && <> <time dateTime={updated}>{updated}</time></>}</p></header>
          {fit.length > 0 && <Units units={fit} form="#brief" />}
        </section>
      )}

      {towers.length > 1 && (
        <section className="ls-cmp" id="compare" aria-labelledby="cmp-h">
          <header className="wrap"><h2 id="cmp-h" className="display h2">{t.compare.title}</h2><p>{t.compare.lede}</p></header>
          <Compare towers={towers} units={units} />
        </section>
      )}

      <section className="enq" id="brief" aria-labelledby="brief-h">
        <div className="wrap enq-in">
          <div className="enq-head">
            <h2 id="brief-h" className="display h2">{l.brief}</h2>
            <p>{l.inventoryNote}</p>
            <p className="direct">
              <a className="ulink" href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a>
              <a className="ulink" href={site.mobile.href}><Ltr>{site.mobile.display}</Ltr></a>
              <a className="ulink" href={`mailto:${site.email}`}>{site.email}</a>
            </p>
          </div>
          <EnquiryForm />
        </div>
      </section>
    </div>
  );
}
