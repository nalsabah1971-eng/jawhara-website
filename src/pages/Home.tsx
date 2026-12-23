import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { site } from "../data/site";
import { MQ, useGsap } from "../lib/motion";
import { drift, settle, unveil } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import CityMap from "../components/CityMap";
import Closing from "../components/Closing";
import Figures from "../components/Figures";
import Go from "../components/Go";
import Inside from "../components/Inside";
import Photo from "../components/Photo";
import Skyline from "../components/Skyline";
import { Arrow } from "../components/Bits";

export default function Home() {
  const { t, lang, pick, href } = useI18n(), h = t.home;
  useSeo({
    ...t.seo.home, image: pub("/og/home.jpg"),
    jsonLd: { "@context": "https://schema.org", "@type": "RealEstateAgent", name: pick(site.name), url: `${site.url}/`, telephone: "+96522433335", email: site.email, address: { "@type": "PostalAddress", streetAddress: pick(site.headquarters), addressLocality: "Kuwait City", addressCountry: "KW" }, sameAs: [site.instagram] },
  });
  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      settle(".claim > div > *, .inside-head > :not(.lb-ctl), .why dl > *, .city-head > *, .closing-in > *");
      unveil(".claim-pic"); drift(".claim-pic img", 7);
    });
  }, [lang]);
  return (
    <div ref={scope}>
      <Skyline />
      <div className="ground">
        <Inside />
        <section className="claim" aria-label={pick(site.name)}>
          <div>
            <p className="display claim-text">{h.intro}</p>
            <Figures />
            <Go className="more" to={href("/about")}>{h.companyCta}<Arrow /></Go>
          </div>
          <div className="claim-pic"><Photo shot={{ id: "pearl-towers/ig-beside-al-jawhara", focus: "50% 30%" }} fill={{ w: 42, h: 110, mw: 100, mh: 100 }} /></div>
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
