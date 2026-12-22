import { useEffect, useState } from "react";
import { site } from "../data/site";
import { properties } from "../data/properties";
import type { District, SpaceType } from "../data/types";
import { useI18n } from "../lib/i18n";
import { asset, pub, src } from "../lib/media";
import { gsap, MQ, useGsap } from "../lib/motion";
import { lines, rise, settle } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import BriefLine from "../components/BriefLine";
import CityMap from "../components/CityMap";
import Colonnade from "../components/Colonnade";
import Film from "../components/Film";
import Go from "../components/Go";
import TowerStage, { TwinStage } from "../components/TowerStage";
import Why from "../components/Why";
import { Arrow, Line, Ltr } from "../components/Bits";

export default function Home() {
  const { t, href, lang } = useI18n();
  const [space, setSpace] = useState<SpaceType | "">("");
  const [district, setDistrict] = useState<District | "">("");
  useSeo({
    ...t.seo.home,
    image: pub("/og/home.jpg"),
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "RealEstateAgent", "@id": `${site.url}/#company`, name: site.name[lang], alternateName: site.name[lang === "ar" ? "en" : "ar"], url: site.url || undefined, logo: `${site.url}/brand/icon-512.png`,
          image: site.url + src(asset(properties[0].media.hero), 1200), telephone: ["+96522433335", "+96551905666"], email: site.email, areaServed: { "@type": "City", name: "Kuwait City" },
          address: { "@type": "PostalAddress", streetAddress: "Al Jawhara Tower, Ali Al-Salem Street", addressLocality: "Al-Qibla, Kuwait City", addressCountry: "KW" }, sameAs: [site.instagram],
        },
        { "@type": "WebSite", name: site.name[lang], url: site.url || undefined, inLanguage: [lang] },
        { "@type": "ItemList", itemListElement: properties.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name[lang], url: site.url + href(`/towers/${p.slug}`) })) },
      ],
    },
  });
  // Fetch the tower page while the visitor is still looking at the towers.
  useEffect(() => { const id = window.setTimeout(() => { void import("./Tower"); }, 2500); return () => window.clearTimeout(id); }, []);

  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      // Opening: seven skies are raised bay by bay, then each tower rises in its own.
      gsap.fromTo(".home-hero .bay", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.05, ease: "power4.inOut", stagger: 0.07, clearProps: "clipPath" });
      gsap.fromTo(".home-hero .bay-tower", { yPercent: 70 }, { yPercent: 0, duration: 1.35, ease: "power4.out", stagger: 0.07, delay: 0.5, clearProps: "transform" });
      gsap.fromTo(".home-hero .bay-label", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, stagger: 0.07, delay: 1.1 });
      lines(".home-h1 .ln-i", { delay: 0.15 });
      rise(".home-hero-side > *", { delay: 0.45 });
      settle(".home-intro > *, .why-head, .home-map-head > *, .home-lease-in > *");

      // Chapters: each sky slides over the last (sticky, native scroll). Towers and names are always in place;
      // the scrub only gives them depth: the arriving tower is a little behind its sky, the leaving one sinks back.
      gsap.utils.toArray<HTMLElement>(".stages > .stage").forEach((st) => {
        gsap.fromTo(st.querySelectorAll(".stage-tower"), { yPercent: 7 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: st, start: "top bottom", end: "top top", scrub: true } });
        gsap.to(st.querySelectorAll(".stage-tower .cut"), { yPercent: st.classList.contains("comp-tall") ? -12 : -5, ease: "none", scrollTrigger: { trigger: st, start: "top top", end: "+=110%", scrub: true } });
      });
    });
  }, [lang]);

  const q = new URLSearchParams({ ...(space && { space }), ...(district && { district }) }).toString();
  return (
    <div ref={scope}>
      <section className="home-hero" aria-labelledby="h1">
        <header className="home-hero-head wrap">
          <h1 id="h1" className="display home-h1"><Line>{t.home.h1a}</Line> <Line>{t.home.h1b}</Line></h1>
          <div className="home-hero-side">
            <p>{t.home.lede}</p>
            <Go className="btn" to={href("/leasing")}>{t.home.cta}<Arrow /></Go>
          </div>
        </header>
        <Colonnade eager />
      </section>

      <section className="home-intro wrap" aria-label={site.name[lang]}>
        <p className="home-intro-text display">{t.home.intro}</p>
        <dl className="facts">{t.home.facts.map(([n, l]) => <div key={l}><dt>{l}</dt><dd className="display">{n}</dd></div>)}</dl>
      </section>

      <div className="stages" id="towers">
        <TowerStage slug="al-jawhara-tower" />
        <TowerStage slug="shaikha-tower" />
        <TowerStage slug="downtown-tower" />
        <TwinStage slugs={["pearl-tower-1", "pearl-tower-2"]} />
        <TowerStage slug="silk-tower" />
        <TowerStage slug="salwa-tower" />
      </div>

      <Why />

      <Film />

      <section className="home-map section" aria-labelledby="map-h">
        <header className="home-map-head"><h2 id="map-h" className="display">{t.home.mapTitle}</h2><p>{t.home.mapBody}</p></header>
        <CityMap />
      </section>

      <section className="home-lease on-ink section" aria-labelledby="lease-h">
        <div className="wrap home-lease-in">
          <h2 id="lease-h">{t.home.leaseTitle}</h2>
          <BriefLine space={space} district={district} onSpace={setSpace} onDistrict={setDistrict} />
          <div className="home-lease-act">
            <Go className="btn light" to={href("/leasing") + (q ? `?${q}` : "")}>{t.home.leaseCta}<Arrow /></Go>
            <a className="ulink" href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a>
            <p>{t.home.leaseBody}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
