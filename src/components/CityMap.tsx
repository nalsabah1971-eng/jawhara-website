import { useLayoutEffect, useRef, useState } from "react";
import { properties, bySlug } from "../data/properties";
import { districts } from "../data/site";
import { stages } from "../data/stages";
import type { Property, District } from "../data/types";
import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { nearby } from "../lib/nearby";
import city from "../data/city.json";
import Go from "./Go";
import {Arrow} from "./Bits";

export const spots=city.towers as Record<string,{at:number[];exact:boolean;shape:string}>;
export function mapUrl(p:Property){
 const c=p.coordinates;
 const query=c.precision==="building"?[c.lat,c.lng].join(","):[p.name.en,p.address.en,"Kuwait City"].join(", ");
 return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(query);
}
type View="both"|District;
const bounds={both:[2034,1240,3530,1810],qibla:[1000,1390,960,985],sharq:[3205,1420,1000,1070]};
const offsets:Record<string,number[]>={
 "al-jawhara-tower":[-48,-65],"shaikha-tower":[64,-34],"pearl-tower-1":[68,39],
 "pearl-tower-2":[-44,101],"silk-tower":[-2,55],"downtown-tower":[-40,-62],"salwa-tower":[-10,48]
};
const clamp=(v:number,a:number,b:number)=>Math.min(Math.max(v,a),b);

export default function CityMap({tower}:{tower?:string}){
 const {lang,pick,t,href}=useI18n(), ar=lang==="ar", dir=ar?"rtl":"ltr";
 const [active,select]=useState(tower||properties[0].slug), [view,zoom]=useState<View>("both");
 const frame=useRef<HTMLDivElement>(null), [[W,H],resize]=useState([960,620]);
 useLayoutEffect(()=>{
   const el=frame.current!;
   const measure=()=>resize([el.clientWidth,el.clientHeight]);
   const ro=new ResizeObserver(measure);ro.observe(el);measure();return ()=>ro.disconnect();
 },[]);
 const [cx,cy,w,h]=tower?[...spots[tower].at,1080,843]:bounds[view];
 const k=Math.min(W/w,H/h), x=W/2-cx*k, y=H/2-cy*k, compact=view==="both"&&W<885&&!tower;
 const choose=(v:View)=>{
   zoom(v);
   if(v!=="both"&&bySlug(active)?.district!==v)select(properties.find(p=>p.district===v)!.slug);
 };
 const focus=(p:Property)=>{select(p.slug);if(compact||view!=="both")zoom(p.district)};
 const qs=properties.filter(q=>tower?q.slug===tower:view==="both"||q.district===view);
 const p=bySlug(tower||active)!, target=href("/towers/"+p.slug);
 const occupied:number[][]=[];
 const pins=compact?[]:qs.map(q=>{
    const [u,v]=spots[q.slug].at,[dx,dy]=offsets[q.slug];
    const ax=x+u*k,ay=y+v*k;
    const left=clamp(ax+dx,60,W-60),top=clamp(ay+dy,29,H-56);
    occupied.push([left,top,58,24],[ax,ay,8,9]);
    return {q,ax,ay,left,top};
 });
 const areas=compact?([["qibla",W*.23,H*.53],["sharq",W*.8,H*.53]] as [District,number,number][]):[];
 areas.forEach(([,l,t])=>occupied.push([l,t,60,24]));
 // Keep names at their true anchors. A small screen omits labels that conflict with a larger one.
 const labels=[...city.landmarks,...city.streets].map((l,i)=>{
   const left=x+l.at[0]*k,top=y+l.at[1]*k,name=pick(l.name),street=i>=city.landmarks.length;
   const half=name.length*(ar?4.2:3.9)+12;
   if(left<half||left>W-half||top<22||top>H-40||occupied.some(([a,b,dx,dy])=>Math.abs(left-a)<half+dx&&Math.abs(top-b)<15+dy))return null;
   occupied.push([left,top,half,15]);
   return <span key={i} className={street?"road":"place-name"} dir={dir} style={{left,top}}>{name}</span>;
 });
 return <div className={tower?"atlas single":"atlas"}>
   {!tower&&<div role="group" className="atlas-switch" aria-label={t.map.views}>
    {(["both","qibla","sharq"] as const).map(v=><button key={v} type="button" aria-pressed={v===view} onClick={()=>choose(v)}>{v==="both"?t.map.both:pick(districts[v])}</button>)}
   </div>}
   <div className="city-frame" ref={frame} dir="ltr" data-view={tower?"one":view}>
     <div aria-hidden="true" className="base-plan" style={{width:city.w,height:city.h,transform:`translate(${x}px,${y}px) scale(${k})`}}><img alt="" loading="lazy" src={pub("/media/map/plan.svg")} width={city.w} height={city.h}/></div>
     {labels}
     <svg className="leaders" width="100%" height="100%" aria-hidden="true">{pins.map(({ax,ay,left,top,q})=><g key={q.slug} stroke={p===q?"#f1d299":"#cedbe3"}><path d={`M${ax},${ay} L${left},${top}`}/><circle cx={ax} cy={ay} r={p===q?5:3} fill={spots[q.slug].exact?"white":"#102539"}/></g>)}</svg>
     {pins.map(({q,left,top})=>tower?<span className="pin selected" dir={dir} key={q.slug} style={{left,top}}>{pick(stages[q.slug].name)}</span>:<button className="pin" type="button" dir={dir} key={q.slug} style={{left,top}} aria-pressed={p===q} onClick={()=>focus(q)}>{pick(stages[q.slug].name)}</button>)}
     {areas.map(([d,left,top])=><button className="pin" type="button" key={d} style={{left,top}} dir={dir} onClick={()=>choose(d)}>{pick(districts[d])} +</button>)}
     <svg className="north" viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(42 20 20)"><path d="M20 4v32M13 12l7-8 7 8" fill="none" stroke="currentColor" strokeWidth="1.2"/></g><text x="37" y="8" fontSize="10" textAnchor="middle" fill="currentColor">N</text></svg>
     <p className="city-credit"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>, Overture Maps</p>
   </div>
   {!tower&&<div className="atlas-info">
     <div className="atlas-list" role="group" aria-label={t.map.select}>{properties.map(q=><button type="button" key={q.slug} aria-pressed={p===q} onClick={()=>focus(q)}>{pick(stages[q.slug].name)}</button>)}</div>
     <div aria-live="polite">
      <h3 className="display">{pick(p.name)}</h3>
      <p>{pick(p.address)}</p>
      {!spots[p.slug].exact&&<p>{t.map.near}</p>}
      <p>{t.tower.nearby} · {nearby(p.slug,2).map(l=>pick(l.name)).join(ar?"، ":", ")}</p>
     </div>
     <div className="atlas-links">
      <Go className="ulink" to={target}>{t.home.enter}<Arrow/></Go>
      <Go className="ulink" to={target+"#enquire"}>{t.nav.enquire}</Go>
      <a className="ulink" href={mapUrl(p)} target="_blank" rel="noopener noreferrer">{t.tower.openMaps}</a>
     </div>
   </div>}
 </div>;
}
