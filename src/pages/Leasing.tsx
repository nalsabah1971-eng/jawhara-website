import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { properties } from "../data/properties";
import { districts, site, spaceTypeLabels } from "../data/site";
import type { District, SpaceType } from "../data/types";
import { useI18n } from "../lib/i18n";
import { riseIn, wordsIn } from "../lib/apple";
import { MQ, scrollToEl, useGsap } from "../lib/motion";
import { useSeo } from "../lib/seo";
import Picture from "../components/Picture";
import EnquiryForm from "../components/EnquiryForm";
import { Arrow, Ltr, Words } from "../components/Bits";

export default function Leasing() {
  const { t, pick, href, lang } = useI18n();
  const [params] = useSearchParams();
  const { hash } = useLocation();
  const [space, setSpace] = useState<SpaceType | "">("");
  const [district, setDistrict] = useState<District | "">("");
  const [brief, setBrief] = useState<string[]>(() => (params.get("tower") ? [params.get("tower")!] : []));
  const [maxArea, setMaxArea] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  useSeo(t.seo.leasing);

  useEffect(() => { if (hash === "#brief") { const id = setTimeout(() => scrollToEl("#brief", -60), 350); return () => clearTimeout(id); } }, [hash]);

  const matches = useMemo(() => properties.filter((p) => (!space || p.spaceTypes.includes(space)) && (!district || p.district === district)), [space, district]);

  // Unit-level inventory: rendered only when verified units exist in the data layer.
  const units = useMemo(() => matches.flatMap((p) => p.units.map((u) => ({ ...u, tower: p }))).filter((u) =>
    (!space || u.type === space) && (!onlyAvailable || u.available) && (!maxArea || (u.areaSqm ?? 0) <= +maxArea) && (!maxRent || (u.monthlyRentKwd ?? 0) <= +maxRent)), [matches, space, onlyAvailable, maxArea, maxRent]);
  const hasInventory = properties.some((p) => p.units.length > 0);

  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      wordsIn(".ph-title .wi", { delay: 0.1 });
      riseIn(".ph-head > :not(h1), .ph > :not(h1):not(.ph-title)", { delay: 0.35 });
      riseIn(".finder-step", { delay: 0.35, stagger: 0.1 });
    });
  }, [lang]);

  const toggle = (slug: string) => setBrief((b) => (b.includes(slug) ? b.filter((s) => s !== slug) : [...b, slug]));

  return (
    <div ref={scope} className="page">
      <header className="ph wrap">
        <p className="label">{pick(site.division)}</p>
        <h1 className="display ph-title"><Words text={t.leasing.title} /></h1>
        <p className="lede">{t.leasing.lede}</p>
      </header>

      <section className="finder wrap" aria-label={t.leasing.title}>
        <div className="finder-step">
          <h2 className="finder-q"><span className="num">01</span>{t.leasing.step1}</h2>
          <div className="seg" role="group" aria-label={t.leasing.step1}>
            <button className={`chip ${space === "" ? "is-on" : ""}`} aria-pressed={space === ""} onClick={() => setSpace("")}>{t.leasing.any}</button>
            {(Object.keys(spaceTypeLabels) as SpaceType[]).map((s) => (
              <button key={s} className={`chip ${space === s ? "is-on" : ""}`} aria-pressed={space === s} onClick={() => setSpace(s)}>{pick(spaceTypeLabels[s])}</button>
            ))}
          </div>
        </div>
        <div className="finder-step">
          <h2 className="finder-q"><span className="num">02</span>{t.leasing.step2}</h2>
          <div className="seg" role="group" aria-label={t.leasing.step2}>
            <button className={`chip ${district === "" ? "is-on" : ""}`} aria-pressed={district === ""} onClick={() => setDistrict("")}>{t.leasing.any}</button>
            {(Object.keys(districts) as District[]).map((d) => (
              <button key={d} className={`chip ${district === d ? "is-on" : ""}`} aria-pressed={district === d} onClick={() => setDistrict(d)}>{pick(districts[d])}</button>
            ))}
          </div>
        </div>

        {hasInventory && (
          <div className="finder-step">
            <h2 className="finder-q"><span className="num">+</span>{t.tower.unitsTitle}</h2>
            <div className="finder-units">
              <label className="field"><span>{t.tower.area} ≤ m²</span><input inputMode="numeric" value={maxArea} onChange={(e) => setMaxArea(e.target.value.replace(/\D/g, ""))} /></label>
              <label className="field"><span>{t.tower.rent} ≤ KWD</span><input inputMode="numeric" value={maxRent} onChange={(e) => setMaxRent(e.target.value.replace(/\D/g, ""))} /></label>
              <label className={`chip ${onlyAvailable ? "is-on" : ""}`}><input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} />{t.tower.available}</label>
            </div>
            <table className="units">
              <thead><tr><th>{t.nav.portfolio}</th><th>{t.tower.type}</th><th>{t.tower.floor}</th><th>{t.tower.area}</th><th>{t.tower.rent}</th><th /></tr></thead>
              <tbody>
                {units.map((u) => (
                  <tr key={u.tower.slug + u.id}><td><Link className="ulink" to={href(`/towers/${u.tower.slug}`)}>{pick(u.tower.name)}</Link></td><td>{pick(spaceTypeLabels[u.type])}</td><td>{u.floor ?? "—"}</td><td className="num">{u.areaSqm ? `${u.areaSqm} m²` : "—"}</td><td className="num">{u.monthlyRentKwd ? `KWD ${u.monthlyRentKwd.toLocaleString()}` : "—"}</td><td>{u.available ? t.tower.available : t.tower.let}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="finder-step">
          <div className="finder-res-head">
            <h2 className="finder-q"><span className="num">03</span>{t.leasing.step3}</h2>
            <p className="muted" aria-live="polite">
              {t.portfolio.count(matches.length)}
              {(space || district) && <> · <button className="ulink" onClick={() => { setSpace(""); setDistrict(""); }}>{t.leasing.clear}</button></>}
            </p>
          </div>
          {matches.length === 0 ? <p className="lede finder-none">{t.leasing.none}</p> : (
            <ul className="finder-list">
              {matches.map((p) => {
                const on = brief.includes(p.slug);
                return (
                  <li key={p.slug} className={`finder-item ${on ? "is-on" : ""}`}>
                    <Link to={href(`/towers/${p.slug}`)} className="finder-img" tabIndex={-1} aria-hidden="true"><Picture id={p.media.hero} fill sizes="(min-width: 900px) 9vw, 22vw" alt="" /></Link>
                    <div className="finder-info">
                      <p className="label bare muted"><span className="num">{p.index}</span> · {pick(districts[p.district])}</p>
                      <h3 className="display"><Link to={href(`/towers/${p.slug}`)}>{pick(p.name)}</Link></h3>
                      <p className="muted">{pick(p.propertyType)}</p>
                    </div>
                    <button className={`btn ${on ? "cobalt" : "ghost"} finder-add`} aria-pressed={on} onClick={() => toggle(p.slug)}>{on ? `✓ ${t.leasing.added}` : `+ ${t.leasing.addTower}`}</button>
                  </li>
                );
              })}
            </ul>
          )}
          {!hasInventory && <p className="finder-note muted">{t.leasing.inventoryNote}</p>}
        </div>
      </section>

      <section className="brief on-paper2 section" id="brief" aria-labelledby="brief-h">
        <div className="wrap brief-grid">
          <div className="brief-head">
            <p className="label">{t.leasing.brief}</p>
            <h2 id="brief-h" className="display">{t.form.title}</h2>
            <div className="brief-direct">
              <a className="ulink" href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a>
              <a className="ulink" href={site.mobile.href}><Ltr>{site.mobile.display}</Ltr></a>
              <a className="ulink" href={`mailto:${site.email}`}>{site.email}</a>
            </div>
            <Link className="ulink brief-all" to={href("/portfolio")}>{t.home.allTowers} <Arrow /></Link>
          </div>
          <EnquiryForm key={space} towers={brief} onTowersChange={setBrief} space={space} />
        </div>
      </section>
    </div>
  );
}
