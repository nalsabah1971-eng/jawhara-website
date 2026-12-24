import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { site } from "../data/site";
import { usePictures } from "../lib/motion";
import { useSeo } from "../lib/seo";
import CityMap from "../components/CityMap";
import Closing from "../components/Closing";
import Figures from "../components/Figures";
import Go from "../components/Go";
import Inside from "../components/Inside";
import Photo from "../components/Photo";
import Facade from "../components/Facade";
import { Arrow } from "../components/Bits";

export default function Home() {
  const { t, lang, pick, href } = useI18n(), h = t.home;
  useSeo({
    ...t.seo.home, image: pub("/og/home.jpg"),
    jsonLd: { "@context": "https://schema.org", "@type": "RealEstateAgent", name: pick(site.name), url: `${site.url}/`, telephone: "+96522433335", email: site.email, address: { "@type": "PostalAddress", streetAddress: pick(site.headquarters), addressLocality: "Kuwait City", addressCountry: "KW" }, sameAs: [site.instagram] },
  });
  const scope = usePictures<HTMLDivElement>(lang);
  return (
    <div ref={scope}>
      <Facade />
      <div className="ground" id="company">
        <section className="claim" aria-label={pick(site.name)}>
          <div>
            <h2 className="eyebrow">{pick(site.name)}</h2><p className="display claim-text">{h.intro}</p>
            <Figures />
            <div className="claim-links"><Go className="more" to={href("/about")}>{h.companyCta}<Arrow /></Go><Go className="ulink" to="#locations">{lang==="ar"?"مواقع الأبراج":"Tower locations"}</Go></div>
          </div>
          <div className="claim-pic"><Photo shot={{ id: "al-jawhara-tower/photo-terrace", focus: "60% 60%" }} fill={{ w: 42, h: 110, mw: 100, mh: 49 }} /></div>
        </section>
        <Inside />
        <section id="locations" className="plan on-madder" aria-labelledby="plan-h">
          <header className="wrap city-head"><h2 id="plan-h" className="display h2">{h.mapTitle}</h2><p>{h.mapBody}</p></header>
          <CityMap />
        </section>
        <Closing />
      </div>
    </div>
  );
}
