import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import { riseOnScroll, wordsIn } from "../lib/apple";
import { gsap, MQ, useGsap } from "../lib/motion";
import { useSeo } from "../lib/seo";
import { site } from "../data/site";
import { properties } from "../data/properties";
import { asset, src } from "../lib/media";
import Hero from "../components/Hero";
import Seven from "../components/Seven";
import Film from "../components/Film";
import CityMap from "../components/CityMap";
import { Arrow, Ltr, Words } from "../components/Bits";

export default function Home() {
  const { t, href, pick, lang } = useI18n();
  useSeo({
    ...t.seo.home,
    image: src(asset(properties[0].media.hero), 1200),
    jsonLd: {
      "@context": "https://schema.org", "@type": "RealEstateAgent", name: site.name[lang], url: site.url || undefined,
      telephone: "+96522433335", email: site.email, areaServed: "Kuwait City",
      address: { "@type": "PostalAddress", streetAddress: "Al Jawhara Tower, Ali Al-Salem Street", addressLocality: "Al-Qibla, Kuwait City", addressCountry: "KW" },
      sameAs: [site.instagram],
    },
  });

  // Warm the tower route so the shared-element transition never waits on the network.
  useEffect(() => { const id = window.setTimeout(() => { void import("./Tower"); }, 2500); return () => window.clearTimeout(id); }, []);

  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      // Manifesto: the sentence is lit word by word as it is read.
      gsap.fromTo(".manifesto-text .wi", { opacity: 0.16 }, {
        opacity: 1, ease: "none", stagger: 0.5,
        scrollTrigger: { trigger: ".manifesto-text", start: "top 78%", end: "bottom 42%", scrub: 0.4 },
      });
      // Why: each row is a floor; its datum line is drawn as it arrives.
      gsap.utils.toArray<HTMLElement>(".why-row").forEach((row) => {
        gsap.from(row, { "--draw": 0, duration: 1.2, ease: "expo.inOut", scrollTrigger: { trigger: row, start: "top 88%" } });
      });
      riseOnScroll(".why-cell");
      wordsIn(".lease-title .wi", { scrollTrigger: { trigger: ".lease", start: "top 70%" } });
      // section openings rise softly out of a blur as they arrive
      riseOnScroll(".manifesto-grid > .label, .manifesto-foot > *, .where-head > *, .why-head > *, .lease-grid > .label, .lease-side > *");
      gsap.from(".citymap-pin", { autoAlpha: 0, y: -30, duration: 0.8, stagger: 0.07, ease: "expo.out", scrollTrigger: { trigger: ".citymap", start: "top 65%" } });
      gsap.from(".citymap-coast", { strokeDashoffset: 1, duration: 2.2, ease: "power2.inOut", scrollTrigger: { trigger: ".citymap", start: "top 75%" } });
    });
  }, [lang]);

  return (
    <div ref={scope}>
      <Hero />

      <section className="manifesto on-ink section" aria-labelledby="manifesto-label">
        <div className="wrap manifesto-grid">
          <p className="label" id="manifesto-label">{t.home.manifestoLabel}</p>
          <p className="manifesto-text display"><Words text={t.home.manifesto} /></p>
          <div className="manifesto-foot">
            <p className="lede muted">{t.home.manifestoNote}</p>
            <Link className="ulink" to={href("/about")}>{t.nav.about} →</Link>
          </div>
        </div>
      </section>

      <Seven />

      <Film />

      <section className="where on-ink section" aria-labelledby="where-title">
        <div className="wrap">
          <header className="where-head">
            <p className="label">{t.home.mapLabel}</p>
            <h2 id="where-title" className="display">{t.home.mapTitle}</h2>
            <p className="lede muted">{t.home.mapBody}</p>
          </header>
          <CityMap />
        </div>
      </section>

      <section className="why on-cobalt section" aria-labelledby="why-title">
        <div className="wrap">
          <header className="why-head">
            <p className="label">{t.home.whyLabel}</p>
            <h2 id="why-title" className="display">{t.home.whyTitle}</h2>
          </header>
          <ol className="why-list">
            {t.why.map(([title, body], i) => (
              <li className="why-row" key={title}>
                <span className="why-cell why-level num">L{String(t.why.length - i).padStart(2, "0")}</span>
                <h3 className="why-cell display">{title}</h3>
                <p className="why-cell">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="lease section" aria-labelledby="lease-title">
        <div className="wrap lease-grid">
          <p className="label">{t.home.leaseLabel}</p>
          <h2 id="lease-title" className="display lease-title"><Words text={t.home.leaseTitle} /></h2>
          <div className="lease-side">
            <p className="lede">{t.home.leaseBody}</p>
            <div className="lease-actions">
              <Link className="btn cobalt" to={href("/leasing")}>{t.home.leaseCta}<Arrow /></Link>
              <a className="btn ghost" href={site.phone.href}><Ltr>{site.phone.display}</Ltr><Arrow /></a>
            </div>
            <p className="muted lease-hq">{pick(site.headquarters)}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
