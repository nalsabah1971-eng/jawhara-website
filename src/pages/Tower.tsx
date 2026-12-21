import { useLayoutEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { bySlug, properties } from "../data/properties";
import { districts, site, spaceTypeLabels } from "../data/site";
import { useI18n } from "../lib/i18n";
import { Flip, gsap, MQ, scrollToEl, useGsap, useMotion } from "../lib/motion";
import { useSeo } from "../lib/seo";
import { asset, focusOf, src } from "../lib/media";
import { takeHandoff } from "../lib/transition";
import Picture from "../components/Picture";
import Gallery from "../components/Gallery";
import VideoLoop from "../components/VideoLoop";
import CityMap from "../components/CityMap";
import EnquiryForm from "../components/EnquiryForm";
import { Arrow, Ltr, Words } from "../components/Bits";
import NotFound from "./NotFound";

export default function Tower() {
  const { slug } = useParams();
  const p = bySlug(slug);
  return p ? <TowerView key={p.slug} slug={p.slug} /> : <NotFound />;
}

function TowerView({ slug }: { slug: string }) {
  const p = bySlug(slug)!;
  const { t, pick, href, lang } = useI18n();
  const { reduced } = useMotion();
  const hero = asset(p.media.hero);
  const i = properties.indexOf(p);
  const next = properties[(i + 1) % properties.length];
  const twin = bySlug(p.twin);
  const media = useRef<HTMLDivElement>(null);
  const mapsQuery = encodeURIComponent(`${p.name.en}, ${p.address.en}, Kuwait City`);

  useSeo({
    ...p.seo[lang], image: src(hero, 1200),
    jsonLd: {
      "@context": "https://schema.org", "@type": "Place", name: pick(p.name), description: p.seo[lang].description,
      address: { "@type": "PostalAddress", streetAddress: pick(p.address), addressLocality: "Kuwait City", addressCountry: "KW" },
      image: (site.url || "") + src(hero, 1200),
      ...(p.coordinates.precision === "verified" ? { geo: { "@type": "GeoCoordinates", latitude: p.coordinates.lat, longitude: p.coordinates.lng } } : {}),
      amenityFeature: p.amenities.en.map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })),
    },
  });

  // Shared element: the photograph the visitor selected travels into the hero frame (GSAP Flip).
  useLayoutEffect(() => {
    const target = media.current;
    const h = takeHandoff(p.media.hero);
    if (!target || !h || reduced) return;
    const ghost = document.createElement("div");
    ghost.className = "handoff";
    Object.assign(ghost.style, { left: `${h.rect.left}px`, top: `${h.rect.top}px`, width: `${h.rect.width}px`, height: `${h.rect.height}px`, backgroundImage: `url(${src(hero, 800)}), url(${hero.placeholder})`, backgroundPosition: focusOf(hero) });
    document.body.appendChild(ghost);
    target.style.visibility = "hidden";
    const done = () => { target.style.visibility = ""; ghost.remove(); };
    const tween = Flip.fit(ghost, target, { duration: 1.15, ease: "expo.inOut", absolute: true, onComplete: done }) as gsap.core.Tween | null;
    return () => { tween?.kill(); done(); };
  }, [p.media.hero, hero, reduced]);

  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      gsap.from(".th-title .wi", { yPercent: 115, duration: 1.2, stagger: 0.08, ease: "expo.out", delay: 0.35 });
      gsap.from(".th-fade", { autoAlpha: 0, y: 20, duration: 0.9, stagger: 0.07, delay: 0.6 });
      gsap.from(".th-index", { xPercent: lang === "ar" ? -30 : 30, autoAlpha: 0, duration: 1.6, ease: "expo.out", delay: 0.2 });
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => gsap.from(el, { autoAlpha: 0, y: 36, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 86%" } }));
      gsap.utils.toArray<HTMLElement>(".gallery-btn").forEach((el) =>
        gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.3, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 88%" } }));
      gsap.from(".amen li", { "--draw": 0, autoAlpha: 0, duration: 0.9, stagger: 0.06, ease: "expo.out", scrollTrigger: { trigger: ".amen", start: "top 82%" } });
    });
    mm.add(MQ.desktop, () => {
      gsap.to(".th-media .pic", { yPercent: 7, ease: "none", scrollTrigger: { trigger: ".th", start: "top top", end: "bottom top", scrub: true } });
      gsap.fromTo(".next-img .pic", { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".next", start: "top bottom", end: "bottom top", scrub: true } });
    });
  }, [slug, lang]);

  return (
    <article ref={scope} className={`tower tower-${p.layout}`} style={{ ["--tone" as string]: hero.color }}>
      <header className="th on-ink">
        <div className="th-media" ref={media}>
          <Picture id={p.media.hero} fill eager sizes="(min-width: 900px) 44vw, 100vw" />
          {p.media.videos[0] && <VideoLoop name={p.media.videos[0]} />}
        </div>
        <div className="th-body">
          <span className="th-index display num" aria-hidden="true">{p.index}</span>
          <p className="label th-fade"><Link to={href("/portfolio")}>{t.nav.portfolio}</Link> · {pick(districts[p.district])}</p>
          <h1 className="display th-title"><Words text={pick(p.name)} /></h1>
          <p className="th-tag th-fade">{pick(p.tagline)}</p>
          <dl className="plate th-fade">
            <div><dt>{t.tower.location}</dt><dd>{pick(p.address)}</dd></div>
            <div><dt>{t.tower.type}</dt><dd>{pick(p.propertyType)}</dd></div>
          </dl>
          <div className="th-actions th-fade">
            <button className="btn light" onClick={() => scrollToEl("#enquire", -40)}>{t.tower.viewing}<Arrow /></button>
            <a className="btn ghost" href={site.phone.href}>{t.tower.call} · <Ltr>{site.phone.display}</Ltr></a>
          </div>
        </div>
      </header>

      <section className="section wrap tower-over" aria-labelledby="over-h">
        <h2 className="label" id="over-h">{t.tower.overview}</h2>
        <div className="tower-over-text">
          {pick(p.description).map((para, n) => <p key={n} className={`reveal ${n === 0 ? "tower-lead display" : "lede"}`}>{para}</p>)}
          {p.propertyTypeNote && <p className="reveal muted">{pick(p.propertyTypeNote)}</p>}
        </div>
        <ul className="tower-features">
          {p.features.map((f) => (
            <li key={f.title.en} className="reveal">
              <h3 className="display">{pick(f.title)}</h3>
              <p>{pick(f.body)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="section wrap tower-gallery on-paper2" aria-labelledby="gal-h">
        <h2 className="label" id="gal-h">{t.tower.gallery}</h2>
        <Gallery ids={p.media.gallery} layout={p.layout} />
      </section>

      <section className="section wrap tower-amen on-ink" aria-labelledby="amen-h">
        <div className="tower-amen-head">
          <h2 className="label" id="amen-h">{t.tower.amenities}</h2>
          <p className="display tower-amen-count num" aria-hidden="true">{String(pick(p.amenities).length).padStart(2, "0")}</p>
        </div>
        <ol className="amen">
          {pick(p.amenities).map((a, n) => (
            <li key={a}><span className="num">{String(n + 1).padStart(2, "0")}</span><span className="display">{a}</span></li>
          ))}
        </ol>
      </section>

      {twin && (
        <section className="section wrap tower-twin" aria-labelledby="twin-h">
          <div>
            <h2 className="label" id="twin-h">{t.tower.twin}</h2>
            <p className="lede reveal">{t.tower.twinBody}</p>
          </div>
          <Link className="twin-link reveal" to={href(`/towers/${twin.slug}`)}>
            <span className="twin-img"><Picture id={twin.media.hero} fill sizes="(min-width: 900px) 18vw, 40vw" /></span>
            <span className="twin-text"><span className="num muted">{twin.index}</span><span className="display">{pick(twin.name)}</span><span className="ulink">{t.portfolio.view} →</span></span>
          </Link>
        </section>
      )}

      <section className="section wrap tower-loc on-ink" aria-labelledby="loc-h">
        <div className="tower-loc-head">
          <h2 className="label" id="loc-h">{t.tower.location}</h2>
          <p className="display tower-loc-addr">{pick(p.address)}</p>
          <p className="muted">{p.coordinates.precision === "verified" ? "" : t.tower.approx}</p>
          <a className="ulink" href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`} target="_blank" rel="noopener noreferrer">{t.tower.openMaps} ↗</a>
        </div>
        <CityMap initial={p.slug} compact />
      </section>

      <section className="section wrap tower-lease" id="enquire" aria-labelledby="lease-h">
        <div className="tower-lease-head">
          <h2 className="label" id="lease-h">{t.tower.spaces}</h2>
          <p className="display tower-lease-title">{t.tower.enquire}</p>
          <ul className="spaces">
            {p.spaceTypes.map((s) => <li key={s}>{pick(spaceTypeLabels[s])}</li>)}
          </ul>
          <p className="muted">{t.tower.spacesBody}</p>
          {p.units.length > 0 && (
            <table className="units">
              <caption className="label bare">{t.tower.unitsTitle}</caption>
              <thead><tr><th>{t.tower.type}</th><th>{t.tower.floor}</th><th>{t.tower.area}</th><th>{t.tower.rent}</th><th /></tr></thead>
              <tbody>
                {p.units.map((u) => (
                  <tr key={u.id}><td>{pick(spaceTypeLabels[u.type])}</td><td>{u.floor ?? "—"}</td><td className="num">{u.areaSqm ? `${u.areaSqm} m²` : "—"}</td><td className="num">{u.monthlyRentKwd ? `KWD ${u.monthlyRentKwd.toLocaleString()}` : "—"}</td><td>{u.available ? t.tower.available : t.tower.let}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <EnquiryForm towers={[p.slug]} lockTower kind="viewing" />
      </section>

      <Link className="next on-ink" to={href(`/towers/${next.slug}`)} aria-label={`${t.tower.next}: ${pick(next.name)}`}>
        <span className="next-img"><Picture id={next.media.hero} fill sizes="(min-width: 900px) 22vw, 34vw" alt="" /></span>
        <span className="next-body">
          <span className="label">{t.tower.next} · <span className="num">{next.index}</span></span>
          <span className="display next-name">{pick(next.name)}</span>
          <Arrow />
        </span>
      </Link>
    </article>
  );
}
