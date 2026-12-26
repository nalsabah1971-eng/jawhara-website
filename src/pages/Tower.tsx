import { useEffect, type CSSProperties, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import { bySlug, properties } from "../data/properties";
import { riwaq, riwaqPhoto } from "../data/riwaq";
import { stages } from "../data/stages";
import { chat, districts, site, spaceTypeLabels } from "../data/site";
import { useI18n } from "../lib/i18n";
import { MQ, scrollToEl, useGsap } from "../lib/motion";
import { track } from "../lib/track";
import { setTowers, useNeed } from "../lib/need";
import { settle, unveil } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import { asset, pub, src } from "../lib/media";
import CityMap, { spots } from "../components/CityMap";
import Bay from "../components/Bay";
import Photo from "../components/Photo";
import Explore from "../components/Explore";
import Features from "../components/Features";
import Units from "../components/Units";
import { nearby } from "../lib/nearby";
import { free, useInventory } from "../lib/units";
import Ask, { AskPanel } from "../components/Ask";
import Go from "../components/Go";
import { Arrow, Line } from "../components/Bits";
import NotFound from "./NotFound";

export default function Tower() {
  const { slug } = useParams();
  return bySlug(slug) ? <TowerView key={slug} slug={slug!} /> : <NotFound />;
}

function TowerView({ slug }: { slug: string }) {
  const p = bySlug(slug)!, s = stages[slug], i = properties.indexOf(p);
  const { t, pick, href, lang } = useI18n(), w = t.tower;
  const { towers: listed } = useNeed(), kept = listed.includes(slug), rooms = s.views.filter((v) => v.inside).slice(0, 3);
  const next = properties[(i + 1) % properties.length], prev = properties[(i + properties.length - 1) % properties.length];
  const twin = bySlug(p.twin);
  const units = free(useInventory().units).filter((u) => u.tower === slug);
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name.en}, ${p.address.en}, Kuwait City`)}`;
  const url = site.url + href(`/towers/${slug}`), me = [slug];
  const num = (n: number) => n.toLocaleString(lang === "ar" ? "ar-KW-u-nu-arab" : "en", { maximumFractionDigits: 1 });
  const sep = lang === "ar" ? "، " : ", ";
  const dist = (m: number) => `${w.about} ${m >= 1000 ? `${num(m / 1000)} ${w.km}` : `${num(m)} ${w.metres}`}`;

  useSeo({
    ...p.seo[lang], image: pub(`/og/${slug}.jpg`),
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": ["Place", "LocalBusiness"], "@id": `${url}#place`, name: pick(p.name), description: p.seo[lang].description, url, contactPoint: chat,
          address: { "@type": "PostalAddress", streetAddress: pick(p.address), addressLocality: "Kuwait City", addressCountry: "KW" },
          image: site.url + src(asset(p.media.hero), 1200), hasMap: maps,
          ...(p.coordinates.precision === "building" ? { geo: { "@type": "GeoCoordinates", latitude: p.coordinates.lat, longitude: p.coordinates.lng } } : {}),
          amenityFeature: [...pick(p.spec.building), ...pick(p.spec.services)].map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })),
        },
        { "@type": "BreadcrumbList", itemListElement: [[pick(site.shortName), "/"], [t.nav.portfolio, "/portfolio"], [pick(p.name), `/towers/${slug}`]].map(([name, path], k) => ({ "@type": "ListItem", position: k + 1, name, item: site.url + href(path) })) },
      ],
    },
  });
  useEffect(() => track("property_view", { tower: slug }), [slug]);

  const scope = useGsap<HTMLElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      settle(".tw-lead, .spec > *, .near > *, .ft h2, .ft h3, .ft li > p, .ex-side > *, .ask-in > *"); unveil(".ft-pic, .tw-room");
    });
  }, [slug, lang]);

  return (
    <article ref={scope} className={`tw tw-${slug}`} style={{ "--tone": s.tone } as CSSProperties}>
      <header data-place="tower" className={`hero hero-${s.hero.kind} ${s.hero.dark ? "is-dark" : ""}`}>
        <div className="hero-text">
          <h1 className="display tw-name" style={{ "--len": pick(p.name).length } as CSSProperties}><Line>{pick(p.name)}</Line></h1>
          <p className="tw-tag">{pick(p.tagline)}</p>
          <div className="tw-act">
            <Ask towers={me} className="btn is-big">{w.askRent}</Ask>
            <Ask intent="viewing" towers={me} className="more ulink" icon={false}>{w.viewing}</Ask>
          </div>
          <p className="hero-where">{pick(districts[p.district])}. {w.uses} {p.spaceTypes.map((x) => t.home.find.offers[x]).join(sep)}.</p>
        </div>
        {s.hero.shots.map(([id, axis], k) => <div key={id} className={`hero-w is-${k + 1}`}><Bay id={id} axis={axis} h="100vh" alt={asset(id).alt[lang]} eager /></div>)}
      </header>

      <div>
      <nav className="tw-quick wrap" aria-label={w.more} data-place="tower">
        <Ask intent="plans" towers={me} className="more" icon={false}>{w.askPlans}</Ask>
        <a className="more" href={maps} target="_blank" rel="noopener noreferrer">{w.directions}</a>
        <a className="more" href={pub(`/brochures/${slug}-${lang}.pdf`)} target="_blank" rel="noopener" onClick={() => track("brochure_download", { tower: slug })}>{w.getBrochure}</a>
        <button type="button" className="keep" aria-pressed={kept} onClick={() => { if (!kept) track("property_select", { tower: slug }); setTowers(kept ? listed.filter((x) => x !== slug) : [...listed, slug]); }}>{kept ? t.short.kept : t.short.keep}</button>
        {listed.length > 1 && <Go className="more" to={href("/portfolio") + "#compare"}>{t.compare.go} ({num(listed.length)})</Go>}
      </nav>

      {rooms.length > 1 && (
        <section className="tw-rooms wrap" aria-labelledby="rooms-h">
          <h2 id="rooms-h" className="display h2">{w.inside}</h2>
          <ul>{rooms.map((v) => <li key={v.id}><figure><span className="tw-room"><Photo shot={{ id: v.id, focus: "50% 55%" }} tone="colour" fill={{ w: 32, h: 1, mw: 78, mh: 1 }} /></span><figcaption>{pick(asset(v.id).alt)}</figcaption></figure></li>)}</ul>
          {p.twin && <p className="muted">{w.shared}</p>}
        </section>
      )}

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
            <Row label={w.terms} items={[units.length ? <button type="button" className="ulink" onClick={() => scrollToEl("#units")}>{t.units.count(units.length)}</button> : <Ask towers={me} className="ulink" icon={false}>{w.askFree}</Ask>]} />
          </dl>
        </div>
      </section>

      {units.length > 0 && <section className="tw-units wrap" id="units" aria-labelledby="un-h"><h2 id="un-h" className="display h2">{t.units.title}</h2><p>{t.units.lede}</p><Units units={units} named={false} /></section>}

      <Features features={s.features} flip={i % 2 === 1} />
      <Explore slug={slug} views={s.views} />

      <section className="tw-loc on-sand" aria-labelledby="loc-h">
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

      <AskPanel id="enquire" slug={slug} />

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
