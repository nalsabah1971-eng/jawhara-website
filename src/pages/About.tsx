import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { MQ, useGsap } from "../lib/motion";
import { lines, rise, riseOnScroll, unveil } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import { asset } from "../lib/media";
import Go from "../components/Go";
import Picture from "../components/Picture";
import { Arrow, Line } from "../components/Bits";

/** Real photographs of the portfolio, captioned; one per chapter, each cropped by hand. */
const IMG: Array<[string, string]> = [["pearl-towers/ig-beside-al-jawhara", "50% 40%"], ["silk-tower/exterior-street-b", "50% 20%"], ["salwa-tower/ig-lift-lobby", "50% 45%"]];

export default function About() {
  const { t, href, lang } = useI18n(), a = t.about;
  useSeo({ ...t.seo.about, image: pub("/og/home.jpg") });
  const [h1a, h1b] = a.h1.split(/(?<=\.)\s/);
  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      lines(".page-h1 .ln-i", { delay: 0.1 }); rise(".ab-head > p", { delay: 0.35 });
      unveil(".ab .shot"); riseOnScroll(".ab-ch-text > *, .ab-quote p, .ab-values li");
    });
  }, [lang]);
  return (
    <div ref={scope} className="page ab">
      <header className="ab-head wrap">
        <h1 className="display page-h1"><Line>{h1a}</Line> <Line>{h1b}</Line></h1>
        <p>{a.lede}</p>
      </header>
      {a.chapters.map(([, title, body], i) => (
        <section className={`ab-ch ab-ch-${i} wrap`} key={title}>
          <figure><div className="shot"><Picture id={IMG[i][0]} fill focus={IMG[i][1]} sizes="(min-width: 900px) 60vw, 100vw" /></div><figcaption>{asset(IMG[i][0]).alt[lang]}</figcaption></figure>
          <div className="ab-ch-text"><h2 className="display">{title}</h2><p>{body}</p></div>
        </section>
      ))}
      <section className="ab-quote section wrap"><p className="display">{a.quote}</p></section>
      <section className="ab-values on-ink section" aria-labelledby="val-h">
        <div className="wrap ab-values-in">
          <h2 id="val-h" className="display">{a.valuesLabel}</h2>
          <ul>{a.values.map(([k, v]) => <li key={k}><h3>{k}</h3><p>{v}</p></li>)}</ul>
          <Go className="btn light" to={href("/portfolio")}>{t.home.allTowers}<Arrow /></Go>
        </div>
      </section>
    </div>
  );
}
