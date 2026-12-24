import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { properties } from "../data/properties";
import { stages } from "../data/stages";
import { site } from "../data/site";
import { toneOf } from "../lib/tone";
import { useI18n } from "../lib/i18n";
import { lockScroll } from "../lib/motion";
import { landings } from "../data/landings";
import { useContactMessage } from "../lib/need-message";
import { waLink } from "../lib/wa";
import Go from "./Go";
import { Line, Ltr, Mark } from "./Bits";

export default function Nav() {
  const { t, href, switchTo, lang, pick } = useI18n();
  const msg = useContactMessage();

  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [bar, setBar] = useState<"top" | "shown">("top");
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  /** Light over a dark ground, ink on paper. */
  const over = toneOf(pathname);
  const links = [["/portfolio", t.nav.portfolio], ["/leasing", t.nav.leasing], ["/about", t.nav.about], ["/contact", t.nav.contact]];

  const tower=properties.find(p=>pathname===href("/towers/"+p.slug));
  const hasBrief=pathname===href("/contact")||pathname===href("/leasing")||landings.some(l=>pathname===href("/"+l.slug));
  const ask=hasBrief?"#brief":tower?"#enquire":href("/leasing")+"#brief";
  useEffect(()=>setOpen(false),[pathname]);
  useEffect(()=>{
    const on=()=>setBar(scrollY<32?"top":"shown");on();
    addEventListener("scroll",on,{passive:true});return ()=>removeEventListener("scroll",on);
  },[pathname]);
  useEffect(()=>{
    const el=panel.current;if(!el||!open)return;
    lockScroll(true);
    const outside=document.querySelectorAll<HTMLElement>("#main,.footer,.cbar,.skip-link,.consent");
    outside.forEach(x=>x.inert=true);
    const desktop=matchMedia("(min-width:900px)"),close=()=>setOpen(false);
    desktop.addEventListener("change",close);
    el.querySelector<HTMLElement>("a")?.focus();
    const key=(e:KeyboardEvent)=>{
      if(e.key==="Escape"){close();toggle.current?.focus()}
      if(e.key==="Tab"){
        const last=Array.from(el.querySelectorAll("a")).at(-1);
        if(e.shiftKey&&document.activeElement===toggle.current){e.preventDefault();last?.focus()}
        if(!e.shiftKey&&document.activeElement===last){e.preventDefault();toggle.current?.focus()}
      }
    };
    addEventListener("keydown",key);
    return ()=>{desktop.removeEventListener("change",close);removeEventListener("keydown",key);lockScroll(false);outside.forEach(x=>x.inert=x.classList.contains("cbar")&&!x.classList.contains("is-on"))};
  },[open]);
  return (
    <>
      <a className="skip-link" href="#main">{t.nav.skip}</a>
      <header className={`nav is-${open ? "open" : bar} `} data-over={over}>
        <Go to={href("/")} className="nav-brand"><Mark /><span className="nav-word display">{lang === "ar" ? "جوهرة الشويخ" : "Jawhara Al-Shuwaikh"}<small>{t.nav.brand}</small></span></Go>
        <nav className="nav-links" aria-label={t.nav.menu}>
          {links.map(([to, label]) => <NavItem key={to} to={href(to)} label={label} />)}
        </nav>
        <div className="nav-tools">
          <Link className="nav-lang" data-lang to={switchTo} lang={lang === "ar" ? "en" : "ar"} aria-label={t.nav.lang+" · "+t.nav.langLabel}><svg viewBox="0 0 20 20" width="16" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="10" cy="10" r="9"/><ellipse cx="10" cy="10" rx="4" ry="9"/><path d="M1 10h18"/></svg>{t.nav.lang}</Link>
          <Go className="nav-cta" to={ask}>{t.nav.enquire}</Go>
          <button ref={toggle} className="nav-toggle" aria-label={open?t.nav.close:t.nav.menu} aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>{open ? t.nav.close : t.nav.menu}</button>
        </div>
      </header>
      <div id="menu" className="menu" ref={panel} hidden={!open} onClick={e=>{if((e.target as Element).closest("a"))setOpen(false)}} role="region" aria-label={t.nav.menu}>
        <nav className="menu-links display" aria-label={t.nav.menu}>
          {links.map(([to, label]) => <Go key={to} to={href(to)}><Line>{label}</Line></Go>)}
        </nav>
        <ul className="menu-towers">{properties.map((p) => <li key={p.slug}><Go to={href(`/towers/${p.slug}`)}>{pick(stages[p.slug].name)}</Go></li>)}</ul>
        <div className="menu-foot" data-place="menu">
          <a href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a>
          {site.whatsapp.enabled && <a href={waLink(msg)} target="_blank" rel="noopener noreferrer">{t.contact.wa}</a>}
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </div>
      </div>
    </>
  );
}

function NavItem({ to, label }: { to: string; label: string }) {
  const { pathname } = useLocation();
  const on = pathname.replace(/\/$/, "") === to.replace(/\/$/, "") || (/portfolio\/?$/.test(to) && /\/towers\//.test(pathname));
  return <Go to={to} className={`nav-link ${on ? "is-on" : ""}`} aria-current={on ? "page" : undefined}>{label}</Go>;
}
