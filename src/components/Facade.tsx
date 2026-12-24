import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { properties } from "../data/properties";
import { districts } from "../data/site";
import { stages } from "../data/stages";
import { riwaqPhoto } from "../data/riwaq";
import { useI18n } from "../lib/i18n";
import { asset, pub, src, srcset } from "../lib/media";
import { useNeed, setTowers } from "../lib/need";
import { track } from "../lib/track";
import Go from "./Go";

// Wayfinding symbols and optical centres, never plans or measured elevations.
const plates:Record<string,[number,number,string]>={
 "al-jawhara-tower":[1.12,.476,"M5 45V13Q5 10 13 8V3L25 7V45M13 8V45M20 6V45M13 11L20 17L13 23L20 29L13 35L20 41M20 11L13 17L20 23L13 29L20 35L13 41M5 16L13 13M5 37L13 36M8 16V36"],
 "shaikha-tower":[.64,.51,"M4 45V13L13 6V45M13 12L18 11V45M18 10L26 6V45M13 6L17 7V11M26 6L23 5L18 8V10M4 18L13 16M18 16L26 14M4 34H13M18 34H26M7 15V33M23 15V34"],
 "downtown-tower":[.73,.47,"M4 45V9L18 4V45M18 6L25 10V45M7 40V11L15 8V40ZM21 12V40M4 42H25M10 11V39M13 9V39"],
 "pearl-tower-1":[.77,.6,"M3 45V13L12 10V45M14 45V9L24 5V45M24 5L27 8V45M3 17L12 14M14 13L24 9M3 22L12 19M14 18L24 14M3 27L12 25M14 23L24 20M3 33L12 31M14 28L24 26M3 39H12M14 34L24 32M14 40L24 38"],
 "pearl-tower-2":[.66,.43,"M3 45V11L11 4L21 10V45M21 14L27 18V45M11 4V45M4 36H11L21 37H27M15 7V36M18 9V37M24 16V37M7 11V21"],
 "silk-tower":[.58,.46,"M4 45V8L13 4Q19 3 25 7V45M13 4V17Q13 20 18 22T25 29M4 25L13 18M4 29L14 22L25 31M4 33L14 27L25 35M4 37L14 32L25 39M4 42L14 37L25 43M20 5V22M9 6V20"],
 "salwa-tower":[.84,.442,"M6 45V10L16 4L23 7V32H27V36H22V45M16 4V45M6 33L16 31L23 32M6 36L16 35L22 36M6 15L16 10M6 20L16 16M6 25L16 22M6 30L16 28M20 10V23"]
};
function Elevation({slug}:{slug:string}){
 return <svg className="elevation" viewBox="0 0 30 48" fill="none" stroke="currentColor" strokeWidth="1.12" strokeLinejoin="round" aria-hidden="true"><path d={plates[slug][2]}/><path d="M1 45H29"/></svg>
}
export function Bookmark({on}:{on:boolean}){
 return <svg width="18" height="21" viewBox="0 0 18 21" fill={on?"currentColor":"none"} stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M2.5 2H15.5V18.5L9 14L2.5 18.5Z"/></svg>
}
function Portrait({slug,study,ar}:{slug:string;study:boolean;ar:boolean}){
 const a=asset(riwaqPhoto(slug)),[width,axis]=plates[slug];
 const [failed,fail]=useState(false),[lost,lostTrace]=useState(false),[outline,show]=useState(false),[ready,load]=useState(false);
 const frame=useRef<HTMLDivElement>(null);
 const size=`(max-width: 699px) min(460px, max(105vw, ${Math.round(a.ratio*86)}vh)), max(${Math.round(width*100)}vw, ${Math.round(a.ratio*105)}vh)`;
 useEffect(()=>{
  const box=frame.current!,img=box.querySelector<HTMLImageElement>("picture img");
  if(img?.complete){if(img.naturalWidth)load(true);else fail(true)}
  const device=navigator as Navigator & {deviceMemory?:number;connection?:{saveData?:boolean}};
  if(device.connection?.saveData || (device.deviceMemory??8)<4||(device.hardwareConcurrency??8)<4)box.classList.add("static-lens");
  if(!("IntersectionObserver" in window))return;
  const io=new IntersectionObserver(([e])=>box.classList.toggle("still",!e.isIntersecting));
  io.observe(box);return ()=>io.disconnect();
 },[]);
 return <div className="exposure" ref={frame} style={{"--width":width,"--axis":axis,"--ratio":a.ratio} as CSSProperties}>
  <div className="negative">
   {(!ready||failed)&&!outline&&<div className="plate-fallback"><Elevation slug={slug}/></div>}
   {!failed&&<picture><source type="image/avif" srcSet={srcset(a,"avif")} sizes={size}/><img src={src(a)} srcSet={srcset(a,"webp")} sizes={size} alt={a.alt[ar?"ar":"en"]} fetchPriority="high" onLoad={()=>load(true)} onError={()=>fail(true)}/></picture>}
   {!lost&&(study||failed)&&<div className={"tracing"+(outline?" drawn":"")}><img src={pub("/media/studies/"+slug+".webp")} alt="" onLoad={()=>show(true)} onError={()=>lostTrace(true)}/></div>}
  </div>
  {(failed||(lost&&study))&&<span role="status" className="plate-alert">{failed?(ar?"الصورة غير متاحة":"Photograph unavailable"):(ar?"الرسم غير متاح":"Drawing unavailable")}</span>}
 </div>;
}
export default function Facade(){
 const {pick,lang,href,t}=useI18n(),ar=lang==="ar";
 const [index,select]=useState(0),[study,toggle]=useState(false);
 const bar=useRef<HTMLDivElement>(null),start=useRef<[number,number]|null>(null);
 const {towers}=useNeed(),p=properties[index],slug=p.slug,kept=towers.includes(slug);
 function open(i:number,focus=false){
  const next=(i+properties.length)%properties.length;
  const el=bar.current?.closest("section");
  if(el&&el.offsetHeight<=innerHeight+2&&scrollY>0&&scrollY<innerHeight*.65)window.scrollTo({top:0,behavior:"instant"});
  select(next);track("tower_open",{tower:properties[next].slug});
  if(focus)bar.current?.querySelectorAll("button")[next]?.focus({preventScroll:true});
 }
 function keys(e:KeyboardEvent){
  const d=ar?-1:1,n=({ArrowLeft:index-d,ArrowRight:index+d,Home:0,End:6} as Record<string,number>)[e.key];
  if(n!==undefined){e.preventDefault();open(n,true)}
 }
 const title=pick(p.name).replace(/\sTower.*$/,""),suffix=pick(p.name).replace(/^.*?Tower/,"Tower");
 const view=href("/portfolio")+(towers.length>1?"#compare":"");
 const studyLabel=study?(ar?"الصورة":"Photograph"):(ar?"رسم الواجهة":"Façade drawing");
 return <section className="facade on-ink" aria-label={t.map.select} data-place="opening">
  <div className="plate" data-slug={slug} onTouchStart={e=>{start.current=[e.touches[0].clientX,e.touches[0].clientY]}}
   onTouchEnd={e=>{if(!start.current)return;const dx=e.changedTouches[0].clientX-start.current[0],dy=e.changedTouches[0].clientY-start.current[1];start.current=null;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.8)open(index+(dx<0?1:-1)*(ar?-1:1))}}>
   <Portrait key={slug} slug={slug} study={study} ar={ar}/>
   <div className="plate-copy">
    <div aria-live="polite" aria-atomic="true">
     <p className="place"><svg viewBox="0 0 20 24" width="16" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M18 10c0 5-8 12-8 12S2 15 2 10a8 8 0 1 1 16 0Z"/><circle cx="10" cy="10" r="2.7"/></svg>{pick(districts[p.district])}{ar?"، مدينة الكويت":", Kuwait City"}</p>
     <h1 className="display" key={slug}>{ar?pick(p.name):<>{title} <em>{suffix}</em></>}</h1>
     <p className="plate-caption">{pick(p.tagline)}</p>
    </div>
    <div className="plate-actions">
     <Go className="btn" to={href("/towers/"+slug)}>{ar?"اكتشف البرج":"Explore tower"}</Go>
     <button className="save" type="button" aria-pressed={kept} onClick={()=>setTowers(kept?towers.filter(x=>x!==slug):[...towers,slug])}><Bookmark on={kept}/>{kept?(ar?"محفوظ":"Saved"):(ar?"احفظ البرج":"Shortlist")}</button>
     <Go className="mobile-enquire" to={href("/towers/"+slug)+"#enquire"}>{t.nav.enquire}</Go>
    </div>
   </div>
   <div className="plate-tools">
    <Go className="all-towers" to={view}><svg viewBox="0 0 18 18" width="16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 1h6v6H1zM11 1h6v6h-6zM1 11h6v6H1zM11 11h6v6h-6z"/></svg>{towers.length>1?t.compare.go+" ("+towers.length+")":t.home.allTowers}</Go>
    <button type="button" aria-pressed={study} aria-label={studyLabel} className="switch-study" onClick={()=>toggle(!study)}>
     <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M12 3 1 9l11 6 11-6ZM2 13l10 5.5L22 13M2 17l10 5 10-5"/></svg><span>{studyLabel}</span>
    </button>
   </div>
  </div>
  <div className="plate-index" ref={bar} onKeyDown={keys} role="group" aria-label={t.map.select}>
   {properties.map((q,i)=><button key={q.slug} type="button" aria-label={pick(stages[q.slug].name)+" · "+pick(q.name)} aria-pressed={index===i} onClick={()=>open(i)}><Elevation slug={q.slug}/><span>{pick(stages[q.slug].name)}</span></button>)}
   <Go to={view}>{towers.length>1?t.compare.go:ar?"الكل":"View all"}</Go>
  </div>
 </section>
}
