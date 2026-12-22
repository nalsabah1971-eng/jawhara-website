import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { properties } from "@data/properties";
import { site, spaceTypeLabels } from "@data/site";
import type { SpaceType } from "@data/types";
import { useSeo } from "@shared/seo";
import { Head } from "../components/Bits";
import Go, { travel } from "../components/Go";
import Icon from "../components/Icon";
import Photo from "../components/Photo";
import { show3d } from "../components/StageHost";
import Tag from "../components/Tag";
import { setBrief } from "../lib/brief";
import { org, PORTRAIT, share } from "../lib/ld";
import { ScrollTrigger } from "../lib/scroll";
import { live, setStage, useStage } from "../lib/stage";
import { num, useWords, wa } from "../lib/use";

const INSIDE = ["salwa-tower/ig-reception", "pearl-towers/ig-executive", "salwa-tower/ig-lift-lobby", "pearl-towers/ig-boardroom", "downtown-tower/ig-roof-terrace"];
export default function Home() {
  const { w, t, pick, href, lang } = useWords(), h = w.home, { can, chapter } = useStage(), nav = useNavigate(), top = useRef<HTMLDivElement>(null), end = useRef<HTMLElement>(null), rail = useRef<HTMLUListElement>(null);
  useSeo({ ...t.seo.home, image: share("al-jawhara-tower/photo-avenue"), jsonLd: org(lang) });
  useEffect(() => {
    live.scroll = 0; live.seen = true; setStage({ mode: "home", level: null, suite: null, hover: null, spread: false, hour: 9.3, chapter: 0 }); live.wake();
    const a = ScrollTrigger.create({ trigger: top.current, start: "top top", end: "bottom bottom", onUpdate: (s) => { live.scroll = s.progress; setStage({ chapter: s.progress < 0.22 ? 0 : s.progress < 0.68 ? 1 : 2 }); live.wake(); } });
    const b = ScrollTrigger.create({ trigger: top.current, start: "top bottom", end: "bottom top", onToggle: (s) => { live.seen = s.isActive; if (s.isActive) { live.scroll = a.progress; setStage({ hour: 9.3 }); } live.wake(); } });
    const c = ScrollTrigger.create({ trigger: end.current, start: "top bottom", end: "bottom top-=10", onToggle: (s) => { if (s.isActive) { live.seen = true; live.scroll = 0; setStage({ hour: 19.6, chapter: 3 }); } else if (!b.isActive) live.seen = false; live.wake(); } });
    return () => { a.kill(); b.kill(); c.kill(); setStage({ mode: "off" }); };
  }, []);
  const slide = (d: number) => rail.current?.scrollBy({ left: d * (lang === "ar" ? -1 : 1) * rail.current.clientWidth * 0.7, behavior: "smooth" });
  return (
    <>
      <div className="open" ref={top} data-open>
        <section className="ch is-hero"><div className="ch-in">
          <h1 className="mega">{h.h1.map((l, i) => <span key={i}><b style={{ "--i": i } as React.CSSProperties}>{l}</b></span>)}</h1>
          <p className="lede">{h.lead}</p>
          <div className="row"><Go className="btn is-lamp" to={href("/explore/al-jawhara-tower")}>{h.enter}<Icon n="go" flip /></Go><Go className="btn is-line" to={href("/leasing")}>{h.find}</Go>{can === "ask" && <button type="button" className="textb" onClick={show3d}>{h.threeD}</button>}</div>
          <p className="model-note">{w.ex.illus}</p>
        </div></section>
        <section className="ch"><div className="ch-in"><Head>{h.openH}</Head><p className="lede">{h.openP}</p><Go className="btn" to={href("/explore/al-jawhara-tower")}>{h.openCta}<Icon n="go" flip /></Go></div></section>
        <section className="ch is-city"><div className="ch-in"><div className="ch-set"><Head>{h.cityH}</Head><p className="lede">{h.cityP}</p><Go className="btn" to={href("/map")}>{h.cityCta}<Icon n="go" flip /></Go></div></div></section>
      </div>
      <div className={`city-tags ${chapter === 2 ? "is-on" : ""}`} aria-hidden="true">{properties.map((p) => <Tag key={p.slug} kind="tower" id={p.slug}><span>{pick(p.name)}</span></Tag>)}</div>

      <div className="sheet">
        <section className="sky" aria-labelledby="sky">
          <header><Head><span id="sky">{h.skyH}</span></Head><p className="lede">{h.skyP}</p><span className="sky-nav"><button type="button" onClick={() => slide(-1)} aria-label={w.gallery.prev}><Icon n="back" flip /></button><button type="button" onClick={() => slide(1)} aria-label={w.gallery.next}><Icon n="go" flip /></button></span></header>
          <ul className="rail" ref={rail} tabIndex={0} aria-labelledby="sky">
            {properties.map((p) => <li key={p.slug} className={`is-${p.slug}`}><Go to={href(`/towers/${p.slug}`)}><Photo id={PORTRAIT[p.slug]} sizes="(max-width: 700px) 78vw, 34vw" alt="" /><span className="rail-name">{pick(p.name)}</span><small>{pick(p.tagline)}</small></Go></li>)}
          </ul>
        </section>

        <section className="inside">
          <header><Head>{h.inH}</Head><p className="lede">{h.inP}</p><Go className="btn is-line" to={href("/gallery")} state={{ in: true }}>{h.inCta}</Go></header>
          <div className="inside-set">{INSIDE.map((id) => <figure key={id}><Photo id={id} sizes="(max-width: 700px) 66vw, 20vw" /></figure>)}</div>
        </section>

        <section className="kinds">
          <Head>{h.findH}</Head><p className="lede">{h.findP}</p>
          <ul>{(Object.keys(spaceTypeLabels) as SpaceType[]).map((s) => <li key={s}><button type="button" onClick={() => { setBrief({ space: s }); travel(nav, href("/leasing")); }}><span>{pick(spaceTypeLabels[s])}</span><small>{w.list.tray(properties.filter((p) => p.spaceTypes.includes(s)).length)}</small><Icon n="go" flip /></button></li>)}</ul>
        </section>

        <section className="co">
          <Photo id="al-jawhara-tower/photo-avenue" sizes="100vw" className="is-wide" />
          <div><Head>{h.coH}</Head><p className="lede">{t.about.lede}</p><Go className="btn is-line" to={href("/company")}>{h.coCta}</Go></div>
        </section>
      </div>

      <section className="end" ref={end}><div>
        <Head>{h.endH}</Head><p className="lede">{h.endP}</p>
        <div className="row"><a className="btn is-lamp" href={wa(t.wa.general)} target="_blank" rel="noopener noreferrer"><Icon n="wa" />{w.ex.ask}</a><a className="btn is-line" href={site.phone.href}><Icon n="call" /><bdi dir="ltr">{num("en", site.phone.display)}</bdi></a></div>
      </div></section>
    </>
  );
}
