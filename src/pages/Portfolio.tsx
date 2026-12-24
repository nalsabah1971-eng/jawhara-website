import {Bookmark} from "../components/Facade";
import {useState} from "react";
import { properties } from "../data/properties";
import { riwaq, riwaqPhoto } from "../data/riwaq";
import { districts, spaceTypeLabels } from "../data/site";

import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { setNeed, setTowers, useNeedInAddress } from "../lib/need";
import { useSeo } from "../lib/seo";
import { track } from "../lib/track";
import { useInventory } from "../lib/units";
import Bay from "../components/Bay";
import Filters from "../components/Filters";
import {site} from "../data/site";
import Compare from "../components/Compare";
import Go from "../components/Go";
import Tray from "../components/Tray";
import { Arrow } from "../components/Bits";

/** The seven, at a glance: filter them, keep some, set them side by side. */
export default function Portfolio() {
  const { t, pick, href, lang } = useI18n(), { need, matches, towers } = useNeedInAddress(), { units } = useInventory();
  useSeo({ ...t.seo.portfolio, image: pub("/og/home.jpg"), jsonLd:{"@context":"https://schema.org","@type":"ItemList",itemListElement:properties.map((p,i)=>({"@type":"ListItem",position:i+1,name:pick(p.name),url:site.url+href("/towers/"+p.slug)}))} });
  const toggle = (slug: string) => { if (!towers.includes(slug)) track("property_select", { tower: slug }); setTowers(towers.includes(slug) ? towers.filter((s) => s !== slug) : [...towers, slug]); };
  const [focus,select]=useState("");
  const current=matches.find(p=>p.slug===focus)??matches[0], ar=lang==="ar";
  const save=ar?"حفظ":"Save", saved=ar?"محفوظ":"Saved";
  return (
    <div className="collection">
      <div className="register wrap">
        <div className="register-cover">
          {current?<Go key={current.slug} to={href("/towers/"+current.slug)}>
            <Bay id={riwaqPhoto(current.slug)} axis={riwaq.find(r=>r.slug===current.slug)!.axis} h="85vh" eager/>
            <div className="register-caption">
              <div className="eyebrow">{pick(districts[current.district])}</div>
              <p className="display">{pick(current.name)}</p>
              <p>{pick(current.tagline)}</p>
              <span className="ulink">{t.home.enter}<Arrow/></span>
            </div>
          </Go>:<p className="lead">{t.portfolio.noMatch}</p>}
        </div>
        <div className="register-body">
          <h1 className="display page-h1">{ar?"أبراجنا":"Our towers"}</h1>
          <Filters need={need} onNeed={setNeed}/>
          <p className="match-note" role="status">{matches.length?t.portfolio.count(matches.length):t.portfolio.noMatch}</p>
          <ul className="register-list">
           {matches.map(p=>{
             const on=towers.includes(p.slug);
             return <li key={p.slug} data-active={p===current} onMouseEnter={()=>select(p.slug)} onFocus={()=>select(p.slug)}>
              <Go to={href("/towers/"+p.slug)}>
               <span className="register-thumb"><Bay id={riwaqPhoto(p.slug)} axis={riwaq.find(r=>r.slug===p.slug)!.axis} h="10rem"/></span>
               <span className="register-info">
                <span className="district">{pick(districts[p.district])}</span>
                <span className="display">{pick(p.name)}</span>
                <span>{p.spaceTypes.filter(x=>x!=="full-floor"&&x!=="headquarters").map(x=>pick(spaceTypeLabels[x])).join(ar?"، ":", ")}</span>
               </span>
              </Go>
              <button type="button" className="save" aria-pressed={on} aria-label={(on?saved:save)+" · "+pick(p.name)} onClick={()=>toggle(p.slug)}>
                <Bookmark on={on}/>
                <span>{on?saved:save}</span>
              </button>
             </li>
           })}
          </ul>
          <div className="register-help"><p>{t.short.helpBody}</p><Go className="ulink" to={href("/leasing")+"#brief"}>{t.short.helpCta}<Arrow/></Go></div>
        </div>
      </div>
      {towers.length > 1 && (
        <section className="ls-cmp" id="compare" aria-labelledby="cmp-h">
          <header className="wrap"><h2 id="cmp-h" className="display h2">{t.compare.title}</h2><p>{t.compare.lede}</p></header>
          <Compare towers={towers} units={units} />
        </section>
      )}
      <Tray />
    </div>
  );
}
