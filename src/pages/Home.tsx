import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { site } from "../data/site";
import { gsap, MQ, useGsap } from "../lib/motion";
import { drift, settle, unveil } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import CityMap from "../components/CityMap";
import Closing from "../components/Closing";
import Figures from "../components/Figures";
import Go from "../components/Go";
import Inside from "../components/Inside";
import Photo from "../components/Photo";
import Opening from "../components/Opening";
import Spaces from "../components/Spaces";
import Seven from "../components/Seven";
import { properties } from "../data/properties";
import { stages } from "../data/stages";
import { Arrow } from "../components/Bits";

export default function Home() {
  const { t, lang, pick, href } = useI18n(), h = t.home;
  useSeo({
    ...t.seo.home, image: pub("/og/home.jpg"),
    jsonLd: { "@context": "https://schema.org", "@type": "RealEstateAgent", name: pick(site.name), url: `${site.url}/`, telephone: "+96522433335", email: site.email, address: { "@type": "PostalAddress", streetAddress: pick(site.headquarters), addressLocality: "Kuwait City", addressCountry: "KW" }, sameAs: [site.instagram] },
  });
  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      gsap.to(".op-in", { yPercent: -14, ease: "none", scrollTrigger: { trigger: ".op", start: "top top", end: "bottom top", scrub: true } });
      settle(".spaces-head > *, .spaces li, .co-text > *, .inside-head > :not(.lb-ctl), .why dl > *, .city-head > *, .closing-in > *");
      unveil(".co-pic"); drift(".co-pic img", 7);
    });
  }, [lang]);
  return (
    <div ref={scope}>
      <Opening />
      <div className="ground">
        <Spaces />
        <Seven />
        <Inside />
        <section className="co" aria-labelledby="co-h">
          <div className="co-pic"><Photo shot={{ id: "al-jawhara-tower/ig-lattice-sea", focus: "60% 40%" }} fill={{ w: 40, h: 110, mw: 100, mh: 70 }} /></div>
          <div className="co-text">
            <h2 id="co-h" className="display h2">{h.companyTitle}</h2>
            <p className="lead">{h.intro}</p>
            <Figures />
            <Go className="more" to={href("/about")}>{h.companyCta}<Arrow /></Go>
            <ul className="co-index" aria-label={t.map.select}>{properties.map((p) => <li key={p.slug}><Go className="ulink" to={href(`/towers/${p.slug}`)}>{pick(stages[p.slug].name)}</Go></li>)}</ul>
          </div>
        </section>
        <section className="plan on-madder" aria-labelledby="plan-h">
          <header className="wrap city-head"><h2 id="plan-h" className="display h2">{h.mapTitle}</h2><p>{h.mapBody}</p></header>
          <CityMap />
        </section>
        <Closing />
      </div>
    </div>
  );
}
