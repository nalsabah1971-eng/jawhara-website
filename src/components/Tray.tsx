import {useEffect,useState} from "react";
import { bySlug } from "../data/properties";
import { site } from "../data/site";
import { stages } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { scrollToEl } from "../lib/motion";
import { setTowers, useNeed } from "../lib/need";
import { useNeedMessage } from "../lib/need-message";
import { waLink } from "../lib/wa";
import Go from "./Go";
import { Arrow } from "./Bits";

/** The shortlist, at the foot of the screen while there is one: compare the towers in it, or ask about them. */
export default function Tray({ ask }: { ask?: string }) {
  const { t, pick, href, lang } = useI18n(), { need, towers } = useNeed(), msg = useNeedMessage(need, towers), on = towers.length > 0;
  const [away,set]=useState(false);
  useEffect(()=>{
   const target=ask?document.querySelector(ask):null;
   if(!target)return;
   const observer=new IntersectionObserver(([entry])=>set(entry.isIntersecting),{rootMargin:"0px 0px -100px"});
   observer.observe(target);return ()=>observer.disconnect();
  },[ask]);
  return (
    <aside className={`tray ${on && !away ? "is-on" : ""}`} aria-label={t.short.title} inert={!on||away} data-place="shortlist">
      <p aria-live="polite"><b>{t.short.title}</b> <span>{towers.map((s) => pick(stages[bySlug(s)!.slug].name)).join(lang === "ar" ? "، " : ", ")}</span></p>
      <div>
        <button type="button" className="ulink" onClick={() => setTowers([])}>{t.short.clear}</button>
        {towers.length > 1 && <button type="button" className="btn ghost" onClick={() => scrollToEl("#compare", -80)}>{t.compare.go}</button>}
        {site.whatsapp.enabled && <a className="btn ghost is-wa" href={waLink(msg)} target="_blank" rel="noopener noreferrer">{t.contact.wa}</a>}
        {ask ? <button type="button" className="btn" onClick={() => scrollToEl(ask)}>{t.short.ask}<Arrow /></button> : <Go className="btn" to={href("/leasing") + "#brief"}>{t.short.ask}<Arrow /></Go>}
      </div>
    </aside>
  );
}
