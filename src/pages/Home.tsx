import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { site } from "../data/site";
import { gsap, MQ, useGsap } from "../lib/motion";
import { drift, settle, unveil } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import CityMap from "../components/CityMap";
import Film from "../components/Film";
import Inside from "../components/Inside";
import Opening from "../components/Opening";
import Photo from "../components/Photo";
import Seven from "../components/Seven";
import Closing from "../components/Closing";

export default function Home() {
  const { t, lang, pick } = useI18n(), h = t.home;
  useSeo({
    ...t.seo.home, image: pub("/og/home.jpg"),
    jsonLd: { "@context": "https://schema.org", "@type": "RealEstateAgent", name: pick(site.name), url: site.url, telephone: "+96522433335", email: site.email, address: { "@type": "PostalAddress", streetAddress: pick(site.headquarters), addressLocality: "Kuwait City", addressCountry: "KW" }, sameAs: [site.instagram] },
  });
  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      gsap.to(".op-in", { yPercent: -14, ease: "none", scrollTrigger: { trigger: ".op", start: "top top", end: "bottom top", scrub: true } });
      settle(".claim > div > *, .inside-head > *, .why dl > *, .air-text > *, .city-head > *, .closing-in > *");
      unveil(".claim-pic, .air-frame"); drift(".claim-pic img", 7);
    });
  }, [lang]);
  return (
    <div ref={scope}>
      <Opening />
      <section className="claim" aria-label={pick(site.name)}>
        <div>
          <p className="display claim-text">{h.intro}</p>
          <dl className="figures">{h.facts.map(([n, l]) => <div key={l}><dt>{l}</dt><dd className="display">{n}</dd></div>)}</dl>
        </div>
        <div className="claim-pic"><Photo shot={{ id: "pearl-towers/ig-beside-al-jawhara", focus: "50% 30%" }} fill={{ w: 42, h: 110, mw: 100, mh: 100 }} /></div>
      </section>
      <Seven />
      <Inside />
      <Film />
      <section className="plan on-madder" aria-labelledby="plan-h">
        <header className="wrap city-head"><h2 id="plan-h" className="display h2">{h.mapTitle}</h2><p>{h.mapBody}</p></header>
        <CityMap />
      </section>
      <Closing />
    </div>
  );
}
