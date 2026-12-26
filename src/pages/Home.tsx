import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { site } from "../data/site";
import { gsap, MQ, useGsap } from "../lib/motion";
import { settle } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import CityMap from "../components/CityMap";
import Closing from "../components/Closing";
import Figures from "../components/Figures";
import Go from "../components/Go";
import Opening from "../components/Opening";
import Spaces from "../components/Spaces";
import Seven from "../components/Seven";
import { Arrow } from "../components/Bits";

export default function Home() {
  const { t, lang, pick, href } = useI18n(), h = t.home;
  useSeo({
    ...t.seo.home, image: pub("/og/home.jpg"),
    jsonLd: { "@context": "https://schema.org", "@type": "RealEstateAgent", name: pick(site.name), url: `${site.url}/`, telephone: `+${site.whatsapp.number}`, address: { "@type": "PostalAddress", streetAddress: pick(site.headquarters), addressLocality: "Kuwait City", addressCountry: "KW" }, sameAs: [site.instagram] },
  });
  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      // Leaving the first screen: the photograph sinks more slowly than the page, and the words go ahead of it.
      const st = { trigger: ".op", start: "top top", end: "bottom top", scrub: true };
      gsap.to(".op-film", { yPercent: 14, ease: "none", scrollTrigger: st });
      gsap.to(".op-in", { yPercent: -10, ease: "none", scrollTrigger: st });
      settle(".spaces-head > *, .spaces li, .co > *, .city-head > *, .closing-in > *");
    });
  }, [lang]);
  return (
    <div ref={scope}>
      <Opening />
      <div className="ground">
        <Seven />
        <Spaces />
        <section className="plan on-sand" aria-labelledby="plan-h">
          <header className="wrap city-head"><h2 id="plan-h" className="display h2">{h.mapTitle}</h2><p>{h.mapBody}</p></header>
          <CityMap />
        </section>
        <section className="co wrap" aria-labelledby="co-h">
          <div><h2 id="co-h" className="display h2">{h.companyTitle}</h2><p className="lead">{h.intro}</p><Go className="more" to={href("/about")}>{h.companyCta}<Arrow /></Go></div>
          <Figures />
        </section>
        <Closing />
      </div>
    </div>
  );
}
