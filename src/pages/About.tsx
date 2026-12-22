import { bySlug, properties } from "../data/properties";
import { site } from "../data/site";
import { useI18n } from "../lib/i18n";
import { asset, pub } from "../lib/media";
import { gsap, MQ, useGsap } from "../lib/motion";
import { drift, settle, unveil } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import Closing from "../components/Closing";
import Figures from "../components/Figures";
import Go from "../components/Go";
import Photo from "../components/Photo";
import { Line } from "../components/Bits";

/** One photograph per chapter; the caption says which building it is. */
const CHAPTERS = ["al-jawhara-tower/photo-street", "silk-tower/photo-front", "al-jawhara-tower/photo-palm"];

export default function About() {
  const { t, lang, pick, href } = useI18n(), a = t.about;
  useSeo({ ...t.seo.about, image: pub("/og/home.jpg"), jsonLd: { "@context": "https://schema.org", "@type": "Organization", name: site.name.en, alternateName: site.name.ar, url: site.url + href("/"), telephone: "+96522433335", address: { "@type": "PostalAddress", streetAddress: pick(site.headquarters), addressLocality: "Kuwait City", addressCountry: "KW" }, sameAs: [site.instagram] } });
  const [h1a, h1b] = a.h1.split(/(?<=\.)\s/);
  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      gsap.to(".ab-hero .ph", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".ab-hero", start: "top top", end: "bottom top", scrub: true } });
      settle(".ab-lede > *, .ab-ch-text > *, .ab-values > *, .ab-values li, .closing-in > *"); unveil(".ab-ch figure > div"); drift(".ab-quote .ph img", 6);
    });
  }, [lang]);
  return (
    <div ref={scope}>
      <header className="ab-hero on-ink">
        <Photo shot={{ id: "pearl-towers/photo-dusk", focus: "50% 12%", m: "pearl-towers/ig-beside-al-jawhara", mf: "50% 40%" }} fill={{ w: 100, h: 100 }} eager />
        <div className="ab-hero-shade" />
        <h1 className="display page-h1"><Line>{h1a}</Line> <Line>{h1b}</Line></h1>
      </header>
      <section className="ab-lede wrap">
        <p className="display">{a.lede}</p>
        <Figures />
      </section>
      {a.chapters.map(([title, body], i) => (
        <section className={`ab-ch ab-ch-${i}`} key={title}>
          <figure><div><Photo shot={CHAPTERS[i]} sizes="(min-width: 900px) 50vw, 100vw" /></div><figcaption>{pick(asset(CHAPTERS[i]).alt)}</figcaption></figure>
          <div className="ab-ch-text"><h2 className="display h2">{title}</h2><p>{body}</p></div>
        </section>
      ))}
      <section className="ab-quote on-ink"><Photo shot={{ id: "shaikha-tower/photo-crowns", focus: "50% 60%" }} fill={{ w: 100, h: 110 }} alt="" /><p className="display">{a.quote}</p></section>
      <section className="ab-values wrap" aria-labelledby="val-h">
        <h2 id="val-h" className="display h2">{a.registerTitle}</h2>
        <ul>{properties.map((p) => <li key={p.slug}><Go to={href(`/towers/${bySlug(p.slug)!.slug}`)}><span className="display">{pick(p.name)}</span><span>{pick(p.address)}</span></Go></li>)}</ul>
      </section>
      <Closing />
    </div>
  );
}
