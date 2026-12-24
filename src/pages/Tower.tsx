import { useEffect, type CSSProperties, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import { bySlug, properties } from "../data/properties";
import { riwaq, riwaqPhoto } from "../data/riwaq";
import { stages } from "../data/stages";
import { districts, site, spaceTypeLabels } from "../data/site";
import { useI18n } from "../lib/i18n";
import { scrollToEl, usePictures } from "../lib/motion";
import { setTowers, useNeed } from "../lib/need";
import { useNeedMessage } from "../lib/need-message";
import { track } from "../lib/track";
import { useSeo } from "../lib/seo";
import { asset, pub, src } from "../lib/media";
import { waLink } from "../lib/wa";
import CityMap, { spots, mapUrl } from "../components/CityMap";
import Bay from "../components/Bay";
import Explore from "../components/Explore";
import Sign from "../components/Sign";
import Units from "../components/Units";
import { nearby } from "../lib/nearby";
import { free, useInventory } from "../lib/units";
import EnquiryForm from "../components/EnquiryForm";
import Go from "../components/Go";
import { Arrow, Ltr } from "../components/Bits";
import NotFound from "./NotFound";

export default function Tower() {
  const { slug } = useParams();
  return bySlug(slug) ? <TowerView key={slug} slug={slug!} /> : <NotFound />;
}

function TowerView({ slug }: { slug: string }) {
  const p = bySlug(slug)!, s = stages[slug], i = properties.indexOf(p);
  const { t, pick, href, lang } = useI18n(), w = t.tower;
  const next = properties[(i + 1) % properties.length], prev = properties[(i + properties.length - 1) % properties.length];
  const twin = bySlug(p.twin);
  const units = free(useInventory().units).filter((u) => u.tower === slug);
  const maps = mapUrl(p);
  const url = site.url + href(`/towers/${slug}`), { need, towers } = useNeed(), kept = towers.includes(slug), wa = waLink(useNeedMessage((!need.district||need.district===p.district)&&(!need.space||p.spaceTypes.includes(need.space))?need:{district:"",space:"",area:""},[slug]));
  const num = (n: number) => n.toLocaleString(lang === "ar" ? "ar-KW-u-nu-arab" : "en", { maximumFractionDigits: 1 });
  const dist = (m: number) => `${w.about} ${m >= 1000 ? `${num(m / 1000)} ${w.km}` : `${num(m)} ${w.metres}`}`;

  useSeo({
    ...p.seo[lang], image: pub(`/og/${slug}.jpg`),
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": ["Place", "LocalBusiness"], "@id": `${url}#place`, name: pick(p.name), description: p.seo[lang].description, url, telephone: "+96522433335",
          address: { "@type": "PostalAddress", streetAddress: pick(p.address), addressLocality: "Kuwait City", addressCountry: "KW" },
          image: (site.url?new URL(site.url).origin:"")+src(asset(riwaqPhoto(slug)),1200), hasMap: maps,
          ...(p.coordinates.precision === "building" ? { geo: { "@type": "GeoCoordinates", latitude: p.coordinates.lat, longitude: p.coordinates.lng } } : {}),
          amenityFeature: [...pick(p.spec.building), ...pick(p.spec.services)].map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })),
        },
        { "@type": "BreadcrumbList", itemListElement: [[pick(site.shortName), "/"], [t.nav.portfolio, "/portfolio"], [pick(p.name), `/towers/${slug}`]].map(([name, path], k) => ({ "@type": "ListItem", position: k + 1, name, item: site.url + href(path) })) },
      ],
    },
  });
  useEffect(() => track("property_view", { tower: slug }), [slug]);

  const scope = usePictures<HTMLElement>(lang);

  return (
    <article ref={scope} className={`tw tw-${slug}`} style={{ "--tone": s.tone } as CSSProperties}>
      <header className={`hero hero-${s.hero.kind} ${s.hero.dark ? "is-dark" : ""}`}>
        <div className="hero-text">
          <p className="eyebrow">{pick(districts[p.district])}{lang==="ar"?"، مدينة الكويت":", Kuwait City"}</p>
          <h1 className="display tw-name" style={{ "--len": pick(s.name).length } as CSSProperties}><span className="sr">{pick(p.name)}</span><span className="ln" aria-hidden="true"><span className="ln-i">{pick(s.name)}</span></span></h1>
          <p className="tw-tag">{pick(p.tagline)}</p>
          <p className="hero-where">{pick(p.address)}</p>
          <div className="tw-act">
            <button className="btn" type="button" onClick={()=>{dispatchEvent(new CustomEvent("jawhara:kind",{detail:"viewing"}));scrollToEl("#enquire")}}>{w.viewing}<Arrow /></button>
            {site.whatsapp.enabled && <a className="btn ghost" href={wa} target="_blank" rel="noopener noreferrer">{t.contact.wa}</a>}
            {kept&&towers.length>1&&<Go className="ulink" to={href("/portfolio")+"#compare"}>{t.compare.go}</Go>}
            <button type="button" className="keep" aria-pressed={kept} onClick={() => setTowers(kept ? towers.filter((x) => x !== slug) : [...towers, slug])}>{kept ? t.short.kept : t.short.keep}</button>
          </div>
        </div>
        {s.hero.shots.map(([id, axis], k) => <div key={id} className={`hero-w is-${k + 1}`}><Bay id={id} axis={axis} h="100vh" alt={asset(id).alt[lang]} eager /></div>)}
      </header>

      <div>
      <nav className="tower-jump wrap" aria-label={pick(p.name)}>
        {([["spec-h",w.spec],["ex-h",w.gallery],["loc-h",w.location],["enquire",t.nav.enquire]]).map(([id,label])=><Go to={"#"+id} className="ulink" key={id}>{label}</Go>)}
      </nav>
      <section className="tw-over wrap" aria-labelledby="spec-h">
        <p className="tw-lead display">{pick(p.lead)}</p>
        <div>
          <h2 id="spec-h">{w.spec}</h2>
          <dl className="spec">
            <Row label={w.location} items={[pick(p.address), ...pick(p.spec.location).filter((x) => !pick(p.address).toLowerCase().includes(x.toLowerCase()))]} />
            <Row label={w.spaces} items={p.spaceTypes.map((x) => pick(spaceTypeLabels[x]))} />
            <Row label={w.building} items={pick(p.spec.building)} />
            <Row label={w.services} items={pick(p.spec.services)} />
            {twin && <Row label={w.twin} items={[<Go className="ulink" to={href(`/towers/${twin.slug}`)}>{pick(twin.name)}</Go>]} />}
            <Row label={w.plans} items={[<button type="button" className="ulink" onClick={() => { dispatchEvent(new CustomEvent("jawhara:kind", { detail: "plans" })); scrollToEl("#enquire"); }}>{w.askPlans}</button>]} />
            <Row label={w.brochure} items={[<a className="ulink" href={pub(`/brochures/${slug}-${lang}.pdf`)} target="_blank" rel="noopener" onClick={() => track("brochure_download", { tower: slug })}>{w.getBrochure}</a>]} />
            <Row label={w.terms} items={[<button type="button" className="ulink" onClick={() => scrollToEl(units.length ? "#units" : "#enquire")}>{units.length ? t.units.count(units.length) : w.onRequest}</button>]} />
          </dl>
        </div>
      </section>

      {s.flow.map((part) => part === "sign" ? <Sign key={part} sign={s.sign} /> : <Explore key={part} slug={slug} views={s.views} />)}

      {units.length > 0 && <section className="tw-units wrap" id="units" aria-labelledby="un-h"><h2 id="un-h" className="display h2">{t.units.title}</h2><p>{t.units.lede}</p><Units units={units} form="#enquire" named={false} /></section>}

      <section className="tw-loc on-madder" aria-labelledby="loc-h">
        <div className="near">
          <h2 id="loc-h" className="display h2">{pick(districts[p.district])}</h2>
          <p>{pick(p.address)}</p>
          <h3>{w.nearby}</h3>
          <dl>{nearby(slug).map((l) => <div key={l.name.en}><dt>{pick(l.name)}</dt><dd>{dist(l.m)}</dd></div>)}</dl>
          <p className="near-note">{w.nearbyNote}{!spots[slug].exact && ` ${t.map.near}.`}</p>
          <a className="more" href={maps} target="_blank" rel="noopener noreferrer">{w.openMaps}<Arrow /></a>
        </div>
        <CityMap tower={slug} />
      </section>

      <section className="enq" id="enquire" aria-labelledby="lease-h">
        <div className="wrap enq-in">
          <div className="enq-head">
            <h2 className="display h2" id="lease-h">{w.enquire}</h2>
            <p>{w.spacesBody}</p>
            <p className="direct"><a className="ulink" href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a></p>
          </div>
          <EnquiryForm tower={slug} kind="viewing" />
        </div>
      </section>

      </div>
      <nav className="next" aria-label={t.map.select} style={{ "--tone": stages[next.slug].tone } as CSSProperties}>
        <Go className="next-main" to={href(`/towers/${next.slug}`)}>
          <span className="next-pic"><Bay id={riwaqPhoto(next.slug)} axis={riwaq.find((r) => r.slug === next.slug)!.axis} h="70vh" /></span>
          <span className="next-text"><span>{w.next}</span><span className="display next-name">{pick(stages[next.slug].name)}</span><span>{pick(next.tagline)}</span><Arrow /></span>
        </Go>
        <div className="next-row wrap"><Go className="ulink" to={href(`/towers/${prev.slug}`)}>{pick(prev.name)}</Go><Go className="ulink" to={href("/portfolio")}>{t.home.allTowers}</Go></div>
      </nav>
    </article>
  );
}

/** One line of the specification sheet. */
const Row = ({ label, items }: { label: string; items: ReactNode[] }) => (
  <div><dt>{label}</dt><dd>{items.length > 1 ? <ul>{items.map((x, i) => <li key={i}>{x}</li>)}</ul> : items[0]}</dd></div>
);
