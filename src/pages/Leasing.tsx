import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { bySlug, properties } from "../data/properties";
import { districts, site, spaceTypeLabels } from "../data/site";
import { stages } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { MQ, scrollToEl, useGsap } from "../lib/motion";
import { useNeed } from "../lib/need";
import { settle } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import { waLink } from "../lib/wa";
import BriefLine from "../components/BriefLine";
import EnquiryForm from "../components/EnquiryForm";
import { useNeedMessage } from "../components/LeaseLine";
import Photo from "../components/Photo";
import { Arrow, Ltr } from "../components/Bits";

/** Say what is needed, keep the towers that fit, send it. */
export default function Leasing() {
  const { t, pick, lang } = useI18n(), l = t.leasing;
  const { need, setNeed, matches, params } = useNeed();
  const { hash } = useLocation();
  const [brief, setBrief] = useState<string[]>([]);
  const msg = useNeedMessage(need);
  useSeo({ ...t.seo.leasing, image: pub("/og/home.jpg") });
  useEffect(() => { const s = params.get("tower"); if (s && bySlug(s)) setBrief([s]); }, [params]);
  useEffect(() => { if (hash === "#brief") { const id = setTimeout(() => scrollToEl("#brief"), 450); return () => clearTimeout(id); } }, [hash]);
  // Unit-level inventory appears only when verified units exist in the data layer.
  const area = Number(need.area) || 0;
  const units = useMemo(() => matches.flatMap((p) => p.units.map((u) => ({ ...u, tower: p }))).filter((u) => (!need.space || u.type === need.space) && u.available && (!area || !u.areaSqm || u.areaSqm >= area * 0.8)), [matches, need.space, area]);
  const hasInventory = properties.some((p) => p.units.length > 0);
  const scope = useGsap<HTMLDivElement>(({ mm }) => { mm.add(MQ.motion, () => { settle(".enq-head > *"); }); }, [lang]);
  const toggle = (slug: string) => setBrief((b) => (b.includes(slug) ? b.filter((s) => s !== slug) : [...b, slug]));

  return (
    <div ref={scope}>
      <section className="ls wrap">
        <header className="ls-head">
          <h1 className="ls-h1"><span className="ln"><span className="ln-i">{l.title}</span></span></h1>
          <BriefLine need={need} onNeed={setNeed} />
          {site.whatsapp.enabled && <a className="ulink" href={waLink(msg)} target="_blank" rel="noopener noreferrer">{t.home.leaseWa}</a>}
        </header>
        <fieldset className="ls-pick">
          <legend>{matches.length ? l.towersTitle : l.none}</legend>
          <ul>
            {matches.map((p) => {
              const on = brief.includes(p.slug), m = stages[p.slug].scene.main;
              return (
                <li key={p.slug} className={on ? "is-on" : ""}>
                  <label>
                    <input type="checkbox" checked={on} onChange={() => toggle(p.slug)} />
                    <span className="ls-pic"><Photo shot={{ id: m.m ?? m.id, focus: "50% 30%" }} fill={{ w: 25, h: 50, mw: 50, mh: 30 }} alt="" eager={matches.length > 4 && properties.indexOf(p) < 3} /></span>
                    <span className="ls-name display">{pick(stages[p.slug].name)}</span>
                    <span className="ls-info">{pick(districts[p.district])}</span>
                    <span className="ls-state" aria-hidden="true">{on ? l.added : l.addTower}</span>
                  </label>
                </li>
              );
            })}
          </ul>
          <div className="ls-next"><p aria-live="polite">{l.selected(brief.length)}</p><button type="button" className="btn" onClick={() => scrollToEl("#brief")}>{l.brief}<Arrow /></button></div>
        </fieldset>
      </section>

      {hasInventory && (
        <section className="wrap">
          <table className="table"><caption>{t.tower.unitsTitle}</caption>
            <thead><tr><th>{t.portfolio.tower}</th><th>{t.tower.type}</th><th>{t.tower.floor}</th><th>{t.tower.area}</th><th>{t.tower.rent}</th></tr></thead>
            <tbody>{units.map((u) => <tr key={u.tower.slug + u.id}><td>{pick(u.tower.name)}</td><td>{pick(spaceTypeLabels[u.type])}</td><td>{u.floor ?? "—"}</td><td>{u.areaSqm ? `${u.areaSqm} m²` : "—"}</td><td>{u.monthlyRentKwd ? `KWD ${u.monthlyRentKwd.toLocaleString()}` : "—"}</td></tr>)}</tbody>
          </table>
        </section>
      )}

      <section className="enq" id="brief" aria-labelledby="brief-h">
        <div className="wrap enq-in">
          <div className="enq-head">
            <h2 id="brief-h" className="display h2">{l.brief}</h2>
            {!hasInventory && <p>{l.inventoryNote}</p>}
            <p className="direct">
              <a className="ulink" href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a>
              <a className="ulink" href={site.mobile.href}><Ltr>{site.mobile.display}</Ltr></a>
              <a className="ulink" href={`mailto:${site.email}`}>{site.email}</a>
            </p>
          </div>
          <EnquiryForm towers={brief} onTowersChange={setBrief} space={need.space} area={need.area} />
        </div>
      </section>
    </div>
  );
}
