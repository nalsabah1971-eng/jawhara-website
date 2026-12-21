import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { bySlug, properties } from "../data/properties";
import { districts, site, spaceTypeLabels } from "../data/site";
import type { District, SpaceType } from "../data/types";
import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { gsap, MQ, scrollToEl, useGsap } from "../lib/motion";
import { lines, rise } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import BriefLine from "../components/BriefLine";
import Colonnade from "../components/Colonnade";
import EnquiryForm from "../components/EnquiryForm";
import { Arrow, Line, Ltr } from "../components/Bits";

export default function Leasing() {
  const { t, pick, lang } = useI18n();
  const [params] = useSearchParams();
  const { hash } = useLocation();
  const [space, setSpace] = useState<SpaceType | "">(() => { const s = params.get("space"); return s && s in spaceTypeLabels ? (s as SpaceType) : ""; });
  const [district, setDistrict] = useState<District | "">(() => { const d = params.get("district"); return d && d in districts ? (d as District) : ""; });
  const [brief, setBrief] = useState<string[]>(() => (bySlug(params.get("tower") ?? "") ? [params.get("tower")!] : []));
  useSeo({ ...t.seo.leasing, image: pub("/og/home.jpg") });

  useEffect(() => { if (hash === "#brief") { const id = setTimeout(() => scrollToEl("#brief"), 450); return () => clearTimeout(id); } }, [hash]);
  const matches = useMemo(() => properties.filter((p) => (!space || p.spaceTypes.includes(space)) && (!district || p.district === district)), [space, district]);
  // Unit-level inventory appears only when verified units exist in the data layer.
  const units = useMemo(() => matches.flatMap((p) => p.units.map((u) => ({ ...u, tower: p }))).filter((u) => (!space || u.type === space) && u.available), [matches, space]);
  const hasInventory = properties.some((p) => p.units.length > 0);

  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      lines(".page-h1 .ln-i", { delay: 0.1 }); rise(".pf-head > :not(h1), .ls-step", { delay: 0.3 });
      gsap.fromTo(".bay-tower", { yPercent: 60 }, { yPercent: 0, duration: 1.3, ease: "power4.out", stagger: 0.06, delay: 0.25, clearProps: "transform" });
    });
  }, [lang]);
  const toggle = (slug: string) => setBrief((b) => (b.includes(slug) ? b.filter((s) => s !== slug) : [...b, slug]));

  return (
    <div ref={scope} className="page">
      <section className="pf ls">
        <header className="pf-head wrap">
          <h1 className="display page-h1"><Line>{t.leasing.title}</Line></h1>
          <BriefLine space={space} district={district} onSpace={setSpace} onDistrict={setDistrict} />
          <p className="pf-count">{t.leasing.lede}</p>
        </header>
        {matches.length === 0 && <p className="wrap ls-none">{t.leasing.none}</p>}
        <Colonnade shown={matches.map((p) => p.slug)} selected={brief} onToggle={toggle} eager />
        <div className="ls-step wrap">
          <p aria-live="polite"><strong>{t.leasing.step3}</strong> <span>{t.leasing.selected(brief.length)}</span></p>
          <button className="btn" onClick={() => scrollToEl("#brief")}>{t.leasing.brief}<Arrow /></button>
        </div>
      </section>

      {hasInventory && (
        <section className="section wrap">
          <table className="table"><caption>{t.tower.unitsTitle}</caption>
            <thead><tr><th>{t.portfolio.tower}</th><th>{t.tower.type}</th><th>{t.tower.floor}</th><th>{t.tower.area}</th><th>{t.tower.rent}</th></tr></thead>
            <tbody>{units.map((u) => <tr key={u.tower.slug + u.id}><td>{pick(u.tower.name)}</td><td>{pick(spaceTypeLabels[u.type])}</td><td>{u.floor ?? "—"}</td><td>{u.areaSqm ? `${u.areaSqm} m²` : "—"}</td><td>{u.monthlyRentKwd ? `KWD ${u.monthlyRentKwd.toLocaleString()}` : "—"}</td></tr>)}</tbody>
          </table>
        </section>
      )}

      <section className="tw-lease section" id="brief" aria-labelledby="brief-h">
        <div className="wrap tw-lease-in">
          <div className="tw-lease-head">
            <h2 id="brief-h" className="display tw-h">{t.leasing.brief}</h2>
            {!hasInventory && <p>{t.leasing.inventoryNote}</p>}
            <p className="direct-mini">
              <a className="ulink" href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a>
              <a className="ulink" href={site.mobile.href}><Ltr>{site.mobile.display}</Ltr></a>
              <a className="ulink" href={`mailto:${site.email}`}>{site.email}</a>
            </p>
          </div>
          <EnquiryForm key={space} towers={brief} onTowersChange={setBrief} space={space} />
        </div>
      </section>
    </div>
  );
}
