import { useEffect, type CSSProperties, type ReactNode } from "react";
import { useLocation, useParams } from "react-router-dom";
import { bySlug, properties } from "../data/properties";
import { stages } from "../data/stages";
import { districts, site, spaceTypeLabels } from "../data/site";
import { useI18n } from "../lib/i18n";
import { gsap, MQ, scrollToEl, useGsap } from "../lib/motion";
import { useNeed } from "../lib/need";
import { useNeedMessage } from "../lib/need-message";
import { track } from "../lib/track";
import { drift, settle, unveil } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import { asset, pub, src } from "../lib/media";
import { waLink } from "../lib/wa";
import { loopFor } from "../lib/video";
import CityMap, { spots } from "../components/CityMap";
import Explore from "../components/Explore";
import Sign from "../components/Sign";
import Units from "../components/Units";
import { nearby } from "../lib/nearby";
import { free, useInventory } from "../lib/units";
import EnquiryForm from "../components/EnquiryForm";
import Go from "../components/Go";
import Photo from "../components/Photo";
import VideoLoop from "../components/VideoLoop";
import { Arrow, Ltr } from "../components/Bits";
import NotFound from "./NotFound";

export default function Tower() {
  const { slug } = useParams();
  return bySlug(slug) ? <TowerView key={slug} slug={slug!} /> : <NotFound />;
}

function TowerView({ slug }: { slug: string }) {
  const p = bySlug(slug)!, s = stages[slug], i = properties.indexOf(p);
  const { t, pick, href, lang } = useI18n(), w = t.tower;
  const { hash } = useLocation();
  const next = properties[(i + 1) % properties.length], prev = properties[(i + properties.length - 1) % properties.length];
  const twin = bySlug(p.twin), clip = s.film ? loopFor(s.film) : null;
  const units = free(useInventory().units).filter((u) => u.tower === slug);
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name.en}, ${p.address.en}, Kuwait City`)}`;
  const url = site.url + href(`/towers/${slug}`), { need } = useNeed(), wa = waLink(useNeedMessage(need, [slug]));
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
          image: site.url + src(asset(p.media.hero), 1200), hasMap: maps,
          ...(p.coordinates.precision === "building" ? { geo: { "@type": "GeoCoordinates", latitude: p.coordinates.lat, longitude: p.coordinates.lng } } : {}),
          amenityFeature: [...pick(p.spec.building), ...pick(p.spec.services)].map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })),
        },
        { "@type": "BreadcrumbList", itemListElement: [[pick(site.shortName), "/"], [t.nav.portfolio, "/portfolio"], [pick(p.name), `/towers/${slug}`]].map(([name, path], k) => ({ "@type": "ListItem", position: k + 1, name, item: site.url + href(path) })) },
      ],
    },
  });
  useEffect(() => track("property_view", { tower: slug }), [slug]);
  useEffect(() => { if (hash === "#enquire") { const id = setTimeout(() => scrollToEl("#enquire"), 450); return () => clearTimeout(id); } }, [hash]);

  const scope = useGsap<HTMLElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      gsap.to(".tw-hero-pic", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".tw-hero", start: "top top", end: "bottom top", scrub: true } });
      settle(".tw-lead, .spec > *, .near > *, .tw-film-text > *, .sg-text > *, .ex-side > *"); unveil(".sg:not(.is-curve) figure > div, .tw-film-frame"); drift(".sg.is-tall img", 4); drift(".next img", 6);
    });
  }, [slug, lang]);

  return (
    <article ref={scope} className={`tw tw-${slug}`} style={{ "--tone": s.tone } as CSSProperties}>
      <header className={`tw-hero is-${s.hero.kind} on-ink`}>
        <div className="tw-hero-pic"><Photo shot={s.hero} fill={s.hero.kind === "split" ? { w: 48, h: 100, mw: 100, mh: 100 } : { w: 100, h: 100 }} eager alt={pick(p.name)} /></div>
        <div className="tw-hero-shade" />
        <div className="tw-hero-in">
          <h1 className={`display tw-name ${pick(s.name).length > 7 ? "is-long" : ""}`}><span className="sr">{pick(p.name)}</span><span className="ln" aria-hidden="true"><span className="ln-i">{pick(s.name)}</span></span></h1>
          <div className="tw-hero-info">
            <p className="tw-tag">{pick(p.tagline)}</p>
            <div className="tw-act">
              <button className="btn" type="button" onClick={() => scrollToEl("#enquire")}>{w.viewing}<Arrow /></button>
              {site.whatsapp.enabled && <a className="btn ghost" href={wa} target="_blank" rel="noopener noreferrer">{w.wa}</a>}
            </div>
          </div>
        </div>
      </header>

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
            <Row label={w.terms} items={[<button type="button" className="ulink" onClick={() => scrollToEl(units.length ? "#units" : "#enquire")}>{units.length ? t.units.count(units.length) : w.onRequest}</button>]} />
          </dl>
        </div>
      </section>

      {s.flow.map((part) => part === "sign" ? <Sign key={part} sign={s.sign} /> : part === "explore" ? <Explore key={part} slug={slug} views={s.views} /> : clip && (
        <section key={part} className="tw-film on-ink" aria-label={w.filmed}>
          <div className="tw-film-frame"><img src={`${pub(clip.base)}-poster.webp`} alt="" loading="lazy" /><VideoLoop name={s.film!} /></div>
          <div className="tw-film-text"><h2 className="display h2">{t.film.title}</h2><a className="ulink" href={site.instagram} target="_blank" rel="noopener noreferrer">{t.film.more}</a></div>
        </section>
      ))}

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

      <nav className="next on-ink" aria-label={t.map.select}>
        <Go className="next-main" to={href(`/towers/${next.slug}`)}>
          <Photo shot={stages[next.slug].next ? stages[next.slug].next! : stages[next.slug].hero.kind === "split" ? { ...stages[next.slug].hero, focus: "50% 22%" } : stages[next.slug].hero} fill={{ w: 100, h: 80, mh: 80 }} alt="" />
          <span className="next-shade" /><span className="next-text"><span>{w.next}</span><span className="display next-name">{pick(stages[next.slug].name)}</span></span>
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
