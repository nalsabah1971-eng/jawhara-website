import { properties } from "@data/properties";
import { useSeo } from "@shared/seo";
import { Head } from "../components/Bits";
import Go from "../components/Go";
import Photo from "../components/Photo";
import { org, share } from "../lib/ld";
import { useWords } from "../lib/use";
const PICS = ["al-jawhara-tower/photo-terrace", "shaikha-tower/photo-skyline", "al-jawhara-tower/exterior-aerial-sea"];
export default function Company() {
  const { w, t, pick, href, lang } = useWords(), a = t.about; useSeo({ ...t.seo.about, image: share("al-jawhara-tower/photo-avenue"), jsonLd: org(lang) });
  return (
    <div className="page"><header className="top"><Head as="h1">{a.h1}</Head><p className="lede">{a.lede}</p></header>
      <Photo id="al-jawhara-tower/photo-avenue" sizes="100vw" first className="is-wide" />
      <section className="story">{a.chapters.map(([h, p], i) => <article key={h}><Photo id={PICS[i]} sizes="(max-width: 800px) 90vw, 38vw" /><div><Head>{h}</Head><p>{p}</p></div></article>)}</section>
      <section className="names"><p className="lede">{w.company.seven}</p><ul>{properties.map((p) => <li key={p.slug}><Go to={href(`/towers/${p.slug}`)}><b>{pick(p.name)}</b><span>{pick(p.address)}</span></Go></li>)}</ul></section>
    </div>
  );
}
