import { useEffect } from "react";
import { properties, bySlug } from "@data/properties";
import { districts } from "@data/site";
import { useSeo } from "@shared/seo";
import { Shortlist } from "../components/Bits";
import Go from "../components/Go";
import Icon from "../components/Icon";
import Tag from "../components/Tag";
import { share } from "../lib/ld";
import { setStage, useStage } from "../lib/stage";
import { useWords } from "../lib/use";
import { FRAME, SPOTS } from "../data/spots";

export const directions = (p: { coordinates: { lat: number; lng: number; precision: string }; name: { en: string }; address: { en: string } }) => `https://www.google.com/maps/dir/?api=1&destination=${p.coordinates.precision === "building" ? `${p.coordinates.lat},${p.coordinates.lng}` : encodeURIComponent(`${p.name.en}, ${p.address.en}, Kuwait City`)}`;
export default function Map() {
  const { w, pick, href, lang } = useWords(), x = w.map, s = useStage(), at = bySlug(s.tower ?? undefined), live3d = s.ready && !s.failed, flat = s.can === "ask" || s.can === "no" || s.failed;
  useSeo({ title: `${x.h1} | ${lang === "ar" ? "جوهرة الشويخ" : "Jawhara Al-Shuwaikh"}`, description: lang === "ar" ? "مواقع أبراج جوهرة الشويخ السبعة في القبلة وشرق على مجسم لمدينة الكويت." : "The seven Jawhara Al-Shuwaikh towers in Al-Qibla and Sharq on a model of Kuwait City.", image: share("salwa-tower/ig-aerial-signage") });
  useEffect(() => { const want = new URLSearchParams(window.location.search).get("tower"); setStage({ mode: "map", hour: 9.3, tower: bySlug(want ?? undefined)?.slug ?? null, hover: null, level: null }); return () => setStage({ mode: "off", tower: null }); }, []);
  const go = (slug: string | null) => setStage({ tower: s.tower === slug ? null : slug });
  return (
    <div className={`map ${at ? "is-at" : ""}`} data-place="map">
      {live3d && <div className="ex-tags">{properties.map((p) => <Tag key={p.slug} kind="tower" id={p.slug} className={s.tower === p.slug ? "is-on" : ""}><button type="button" tabIndex={-1} aria-hidden="true" onClick={() => go(p.slug)}>{pick(p.name)}</button></Tag>)}</div>}
      {(flat || s.can === "wait") && <div className="map-flat"><div><img src={`${import.meta.env.BASE_URL}stills/plan.webp`} alt="" />{properties.map((p) => { const [a, b] = SPOTS[p.slug]; return <button key={p.slug} type="button" aria-label={pick(p.name)} className={s.tower === p.slug ? "is-on" : ""} style={{ left: `${((a - FRAME[0]) / (FRAME[2] - FRAME[0])) * 100}%`, top: `${((b - FRAME[1]) / (FRAME[3] - FRAME[1])) * 100}%` }} onClick={() => go(p.slug)}><i /></button>; })}</div></div>}
      <section className="map-panel">
        <h1>{x.h1}</h1><p>{x.lead}</p>
        <ul>{properties.map((p) => <li key={p.slug}><button type="button" aria-pressed={s.tower === p.slug} onClick={() => go(p.slug)}><span>{pick(p.name)}</span><small>{pick(districts[p.district])}</small></button></li>)}</ul>
      </section>
      {at && (
        <section className="map-card" aria-live="polite">
          <button type="button" className="x" onClick={() => go(null)} aria-label={x.back}><Icon n="x" /></button>
          <h2>{pick(at.name)}</h2><p>{pick(at.address)}</p><p className="note">{at.coordinates.precision === "building" ? x.exact : x.approx}</p>
          <div className="row"><Go className="btn" to={href(`/towers/${at.slug}`)}>{x.page}</Go><a className="btn is-line" href={directions(at)} target="_blank" rel="noopener noreferrer"><Icon n="pin" />{x.dir}</a><Shortlist slug={at.slug} small /></div>
        </section>
      )}
      <p className="map-credit">{x.credit}</p>
    </div>
  );
}
