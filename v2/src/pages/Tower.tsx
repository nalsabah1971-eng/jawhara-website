import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { bySlug, properties } from "@data/properties";
import { districts, site, spaceTypeLabels } from "@data/site";
import { useSeo } from "@shared/seo";
import { track } from "@shared/track";
import { Head, Shortlist } from "../components/Bits";
import Go from "../components/Go";
import Icon from "../components/Icon";
import Lightbox, { useBox } from "../components/Lightbox";
import Photo from "../components/Photo";
import { place, PORTRAIT, share, shots } from "../lib/ld";
import { useWords, wa } from "../lib/use";
import { sourceOf } from "../three/registry";
import { directions } from "./Map";
import NotFound from "./NotFound";

export default function Tower() { const { slug } = useParams(), p = bySlug(slug); return p ? <Page key={p.slug} slug={p.slug} /> : <NotFound />; }
function Page({ slug }: { slug: string }) {
  const p = bySlug(slug)!, { w, pick, href, lang } = useWords(), x = w.tower, next = properties[(properties.indexOf(p) + 1) % properties.length], set = shots.filter((s) => s.of.includes(slug)), box = useBox(set.map((s) => s.id));
  useSeo({ ...pick(p.seo), image: share(p.media.hero), jsonLd: place(p, lang) });
  useEffect(() => track("property_view", { tower: slug }), [slug]);
  return (
    <div className="page tw">
      <header className="tw-top">
        <div className="tw-pic"><Photo id={PORTRAIT[slug]} sizes="(max-width: 900px) 100vw, 46vw" first /></div>
        <div className="tw-text">
          <p className="where">{pick(districts[p.district])}</p><Head as="h1">{pick(p.name)}</Head><p className="lede">{pick(p.lead)}</p>
          <div className="row"><a className="btn is-lamp" href={wa(x.msg(pick(p.name)))} target="_blank" rel="noopener noreferrer"><Icon n="wa" />{x.ask}</a><a className="btn is-line" href={site.phone.href}><Icon n="call" />{x.call}</a><Shortlist slug={slug} /></div>
        </div>
      </header>
      {sourceOf(slug) && <Go className="tw-3d" to={href(`/explore/${slug}`)}><picture><source media="(max-width: 700px)" srcSet={`${import.meta.env.BASE_URL}stills/floor-tall.webp`} /><img src={`${import.meta.env.BASE_URL}stills/floor-wide.webp`} alt="" loading="lazy" width="1920" height="900" /></picture><span><Head>{x.open3d}</Head><b>{x.open3dP}</b><i className="btn">{w.home.enter}<Icon n="go" flip /></i></span><em>{w.ex.illus}</em></Go>}
      <section className="facts"><Head>{x.facts}</Head><dl>
        <div><dt>{x.address}</dt><dd>{pick(p.address)}{p.coordinates.precision === "street" && <small>{x.approx}</small>}<span className="row"><Go className="textb" to={`${href("/map")}?tower=${slug}`}>{x.map}</Go><a className="textb" href={directions(p)} target="_blank" rel="noopener noreferrer">{x.dir}</a></span></dd></div>
        <div><dt>{x.type}</dt><dd>{pick(p.propertyType)}</dd></div><div><dt>{x.spaces}</dt><dd>{p.spaceTypes.map((s) => pick(spaceTypeLabels[s])).join(lang === "ar" ? "، " : ", ")}</dd></div>
        {(["location", "building", "services"] as const).map((k) => <div key={k}><dt>{k === "location" ? x.where : x[k]}</dt><dd><ul>{pick(p.spec[k]).map((v) => <li key={v}>{v}</li>)}</ul></dd></div>)}
        <div><dt>{x.rent}</dt><dd>{x.rentP}</dd></div>
      </dl></section>
      <section className="shots"><Head>{x.shots}</Head><div className="wall">{set.map((s, i) => <button key={s.id} type="button" onClick={() => box.open(i)} aria-label={`${w.gallery.open} ${i + 1}`}><Photo id={s.id} sizes="(max-width: 700px) 50vw, 30vw" /></button>)}</div></section>
      <Go className="next" to={href(`/towers/${next.slug}`)}><small>{x.next}</small><Head>{pick(next.name)}</Head><Photo id={PORTRAIT[next.slug]} sizes="30vw" alt="" /></Go>
      <Lightbox box={box} />
    </div>
  );
}
