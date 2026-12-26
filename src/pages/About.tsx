import { properties } from "../data/properties";
import { site, spaceTypeLabels } from "../data/site";
import { useI18n } from "../lib/i18n";
import { asset, pub } from "../lib/media";
import { MQ, useGsap } from "../lib/motion";
import { settle, unveil } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import Bay from "../components/Bay";
import Closing from "../components/Closing";
import Figures from "../components/Figures";
import Go from "../components/Go";
import Photo from "../components/Photo";
import { Line } from "../components/Bits";

/** One photograph per chapter; the caption says which building it is. */
const CHAPTERS = ["al-jawhara-tower/photo-street", "al-jawhara-tower/photo-palm"];

/** The company, from its own profile: what it does, how it began, where it works, and the buildings it answers for. No date, client or figure that it has not stated. */
export default function About() {
  const { t, lang, pick, href } = useI18n(), a = t.about;
  useSeo({ ...t.seo.about, image: pub("/og/home.jpg"), jsonLd: { "@context": "https://schema.org", "@type": "Organization", name: site.name.en, alternateName: site.name.ar, url: site.url + href("/"), telephone: `+${site.whatsapp.number}`, address: { "@type": "PostalAddress", streetAddress: pick(site.headquarters), addressLocality: "Kuwait City", addressCountry: "KW" }, sameAs: [site.instagram] } });
  const [h1a, h1b] = a.h1.split(/(?<=\.)\s/);
  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => { settle(".ab-work li, .ab-ch-text > *, .why > *, .ab-reg li, .closing-in > *"); unveil(".ab-ch figure > div"); });
  }, [lang]);
  return (
    <div ref={scope}>
      <header className="ab-hero"><div>
        <h1 className="display page-h1"><Line>{h1a}</Line> <Line>{h1b}</Line></h1>
        <p className="lead">{a.lede}</p>
      </div><div className="ab-pic"><Bay id="pearl-towers/ig-beside-al-jawhara" axis={0.52} h="100vh" alt={asset("pearl-towers/ig-beside-al-jawhara").alt[lang]} eager /></div></header>
      <div>
      <Figures />
      <section className="ab-work wrap" aria-labelledby="work-h">
        <h2 id="work-h" className="display h2">{a.workTitle}</h2>
        <ol>{a.work.map(([title, body]) => <li key={title}><h3 className="display">{title}</h3><p>{body}</p></li>)}</ol>
      </section>
      {a.chapters.map(([title, body], i) => (
        <section className={`ab-ch ab-ch-${i}`} key={title}>
          <figure><div><Photo shot={CHAPTERS[i]} sizes="(min-width: 900px) 60vw, 100vw" /></div><figcaption>{pick(asset(CHAPTERS[i]).alt)}</figcaption></figure>
          <div className="ab-ch-text"><h2 className="display h2">{title}</h2><p>{body}</p></div>
        </section>
      ))}
      <section className="why on-sand" aria-labelledby="why-h">
        <h2 id="why-h" className="display h2">{t.home.whyTitle}</h2>
        <dl>{t.why.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </section>
      <section className="ab-reg wrap" aria-labelledby="val-h">
        <h2 id="val-h" className="display h2">{a.registerTitle}</h2>
        <ul>{properties.map((p) => <li key={p.slug}><Go to={href(`/towers/${p.slug}`)}><span className="display">{pick(p.name)}</span><span>{pick(p.address)}</span><span>{p.spaceTypes.filter((x) => x !== "full-floor" && x !== "headquarters").map((x) => pick(spaceTypeLabels[x])).join(lang === "ar" ? "، " : ", ")}</span></Go></li>)}</ul>
      </section>
      <Closing />
      </div>
    </div>
  );
}
