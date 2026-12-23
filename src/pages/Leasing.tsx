import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { bySlug } from "../data/properties";
import { site, spaceTypeLabels } from "../data/site";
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
import Hits from "../components/Hits";
import Units from "../components/Units";
import { Arrow, Ltr } from "../components/Bits";
import { figures } from "../stage/towers";
import { useStage } from "../stage/useStage";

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
  const fits = matches.map((p) => p.slug).join();
  useStage({ from: { shot: "band", match: fits.split(",") }, pace: "slow" }, [fits]);
  const scope = useGsap<HTMLDivElement>(({ mm }) => { mm.add(MQ.motion, () => { settle(".enq-head > *"); }); }, [lang]);
  const toggle = (slug: string) => { if (!towers.includes(slug)) track("property_select", { tower: slug }); setTowers(towers.includes(slug) ? towers.filter((s) => s !== slug) : [...towers, slug]); };

  return (
    <div ref={scope}>
      <header className="band sees">
        <div className="band-in">
          <h1 className="ls-h1"><span className="ln"><span className="ln-i">{l.title}</span></span></h1>
          <BriefLine need={need} onNeed={setNeed} onEnter={() => scrollToEl(".ls-pick", -90)} />
          <p className="band-n" aria-live="polite">{matches.length ? l.towersTitle(matches.length) : l.none}</p>
        </div>
        <Hits className="is-named">
          {figures.map(({ slug }) => { const p = bySlug(slug)!, on = towers.includes(slug), fits = matches.includes(p); return <button key={slug} type="button" tabIndex={-1} aria-pressed={on} disabled={!fits} aria-label={`${l.addTower}: ${pick(p.name)}`} onClick={() => toggle(slug)}><span><i className="tick" />{pick(stages[slug].name)}</span></button>; })}
        </Hits>
      </header>
      <div className="ground">
      <section className="ls wrap">
        <fieldset className="ls-pick">
          <legend><span className="display">{matches.length ? l.choose : l.none}</span>{matches.length > 0 && <span className="ls-match">{live ? l.matchLive : l.match}</span>}</legend>
          <ul>
            {matches.map((p) => {
              const on = towers.includes(p.slug);
              return (
                <li key={p.slug} className={on ? "is-on" : ""}>
                  <label>
                    <input type="checkbox" checked={on} onChange={() => toggle(p.slug)} aria-label={`${l.addTower}: ${pick(p.name)}`} />
                    <i className="tick" aria-hidden="true" />
                    <span className="ls-name display">{pick(stages[p.slug].name)}</span>
                    <span className="ls-info">{pick(p.address)}</span>
                    <span className="ls-info">{p.spaceTypes.map((x) => pick(spaceTypeLabels[x])).join(lang === "ar" ? "، " : ", ")}{perTower(p.slug) > 0 && <b className="ls-free">{t.units.title}: {t.units.count(perTower(p.slug))}</b>}</span>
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
    </div>
  );
}
