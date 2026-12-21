import { useParams } from "react-router-dom";
import { bySlug, properties } from "../data/properties";
import { skyVars, stages } from "../data/stages";
import { districts, site, spaceTypeLabels } from "../data/site";
import { useI18n } from "../lib/i18n";
import { gsap, MQ, scrollToEl, useGsap } from "../lib/motion";
import { lines, linesOnScroll, rise, riseOnScroll, unveil } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import { asset, pub, src } from "../lib/media";
import CityMap from "../components/CityMap";
import Cutout from "../components/Cutout";
import EnquiryForm from "../components/EnquiryForm";
import Gallery from "../components/Gallery";
import Go from "../components/Go";
import TowerStage from "../components/TowerStage";
import { Arrow, Line, Ltr } from "../components/Bits";
import NotFound from "./NotFound";

export default function Tower() {
  const { slug } = useParams();
  return bySlug(slug) ? <TowerView key={slug} slug={slug!} /> : <NotFound />;
}

function TowerView({ slug }: { slug: string }) {
  const p = bySlug(slug)!, s = stages[slug];
  const { t, pick, href, lang } = useI18n();
  const next = properties[(properties.indexOf(p) + 1) % properties.length];
  const twin = bySlug(p.twin);
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name.en}, ${p.address.en}, Kuwait City`)}`;
  const url = site.url + href(`/towers/${slug}`);

  useSeo({
    ...p.seo[lang], image: pub(`/og/${slug}.jpg`),
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": ["Place", "LocalBusiness"], "@id": `${url}#place`, name: pick(p.name), description: p.seo[lang].description, url, telephone: "+96522433335",
          address: { "@type": "PostalAddress", streetAddress: pick(p.address), addressLocality: "Kuwait City", addressCountry: "KW" },
          image: site.url + src(asset(p.media.hero), 1200), hasMap: maps,
          ...(p.coordinates.precision === "verified" ? { geo: { "@type": "GeoCoordinates", latitude: p.coordinates.lat, longitude: p.coordinates.lng } } : {}),
          amenityFeature: pick(p.amenities).map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })),
        },
        { "@type": "BreadcrumbList", itemListElement: [[pick(site.shortName), "/"], [t.nav.portfolio, "/portfolio"], [pick(p.name), `/towers/${slug}`]].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: site.url + href(path) })) },
      ],
    },
  });

  const scope = useGsap<HTMLElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      gsap.fromTo(".is-page .stage-tower", { yPercent: 34 }, { yPercent: 0, duration: 1.5, ease: "power4.out", delay: 0.15 });
      lines(".is-page .stage-name .ln-i", { delay: 0.35, duration: 1.2 });
      rise(".is-page .stage-info > *", { delay: 0.7 });
      gsap.to(".is-page .cut", { yPercent: s.comp === "tall" ? -16 : 6, ease: "none", scrollTrigger: { trigger: ".is-page", start: "top top", end: "bottom top", scrub: true } });
      riseOnScroll(".tw-over > *, .spec > *, .tw-loc-head > *, .tw-lease-head > *, .gal figcaption, .gal-film-cap > *");
      linesOnScroll(".tw-h .ln-i");
      unveil(".gal .shot");
      gsap.fromTo(".next .cut", { yPercent: 45 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".next", start: "top bottom", end: "bottom bottom", scrub: true } });
    });
  }, [slug, lang]);

  return (
    <article ref={scope} className="tw" style={skyVars(slug)}>
      <TowerStage slug={slug}>
        <p className="stage-addr">{pick(p.address)}</p>
        <div className="stage-act">
          <button className="btn tone" onClick={() => scrollToEl("#enquire")}>{t.tower.viewing}<Arrow /></button>
          <a className="ulink" href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a>
        </div>
      </TowerStage>

      <section className="tw-over section wrap" aria-label={t.tower.overview}>
        <p className="tw-lead display">{pick(p.description)[0]}</p>
        <p className="tw-more">{pick(p.description)[1]}</p>
        <ul className="tw-feat">{p.features.map((f) => <li key={f.title.en}><h3>{pick(f.title)}</h3><p>{pick(f.body)}</p></li>)}</ul>
      </section>

      <section aria-label={t.tower.gallery}>
        <Gallery rows={s.rows} />
        <p className="tw-note wrap">{t.tower.photoNote} {s.rows.some((r) => r.kind !== "film" && r.ids.some((id) => asset(id).origin)) && t.tower.igNote}</p>
      </section>

      <section className="tw-spec section wrap" aria-labelledby="spec-h">
        <h2 id="spec-h" className="display tw-h"><Line>{t.tower.inside}</Line></h2>
        <dl className="spec">
          <div><dt>{t.tower.type}</dt><dd>{pick(p.propertyType)}</dd></div>
          <div><dt>{t.tower.spaces}</dt><dd>{p.spaceTypes.map((x) => pick(spaceTypeLabels[x])).join(lang === "ar" ? "، " : ", ")}</dd></div>
          <div><dt>{t.tower.amenities}</dt><dd><ul>{pick(p.amenities).map((a) => <li key={a}>{a}</li>)}</ul></dd></div>
          {twin && <div><dt>{t.tower.twin}</dt><dd>{t.tower.twinBody} <Go className="ulink" to={href(`/towers/${twin.slug}`)}>{pick(twin.name)}</Go></dd></div>}
        </dl>
      </section>

      <section className="tw-loc wrap" aria-labelledby="loc-h">
        <div className="tw-loc-head">
          <h2 id="loc-h" className="display tw-h"><Line>{pick(districts[p.district])}</Line></h2>
          <p>{pick(p.address)}</p>
          <a className="more" href={maps} target="_blank" rel="noopener noreferrer">{t.tower.openMaps}<Arrow /></a>
        </div>
        <CityMap tower={slug} />
      </section>

      <section className="tw-lease section" id="enquire" aria-labelledby="lease-h">
        <div className="wrap tw-lease-in">
          <div className="tw-lease-head">
            <h2 className="display tw-h" id="lease-h">{t.tower.enquire}</h2>
            <p>{t.tower.spacesBody}</p>
            {p.units.length > 0 && (
              <table className="table">
                <caption>{t.tower.unitsTitle}</caption>
                <thead><tr><th>{t.tower.type}</th><th>{t.tower.floor}</th><th>{t.tower.area}</th><th>{t.tower.rent}</th><th /></tr></thead>
                <tbody>{p.units.map((u) => <tr key={u.id}><td>{pick(spaceTypeLabels[u.type])}</td><td>{u.floor ?? "—"}</td><td>{u.areaSqm ? `${u.areaSqm} m²` : "—"}</td><td>{u.monthlyRentKwd ? `KWD ${u.monthlyRentKwd.toLocaleString()}` : "—"}</td><td>{u.available ? t.tower.available : t.tower.let}</td></tr>)}</tbody>
              </table>
            )}
          </div>
          <EnquiryForm towers={[slug]} lockTower kind="viewing" />
        </div>
      </section>

      <Go className="next" to={href(`/towers/${next.slug}`)} style={skyVars(next.slug)}>
        <span className="next-text"><span>{t.tower.next}</span><span className="display next-name">{pick(stages[next.slug].name)}</span><Arrow /></span>
        <span className="next-tower"><Cutout slug={next.slug} sizes="(min-width: 900px) 34vw, 50vw" /></span>
      </Go>
    </article>
  );
}
