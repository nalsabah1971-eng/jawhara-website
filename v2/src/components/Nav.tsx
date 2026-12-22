import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { site } from "@data/site";
import { pub } from "@shared/media";
import { stripLang } from "@shared/i18n";
import { useBrief } from "../lib/brief";
import { hold } from "../lib/scroll";
import { num, useWords, wa } from "../lib/use";
import Go from "./Go";
import Icon from "./Icon";

export const PAGES = [["explore", "/explore/al-jawhara-tower"], ["towers", "/towers"], ["map", "/map"], ["leasing", "/leasing"], ["gallery", "/gallery"], ["company", "/company"], ["contact", "/contact"]] as const;
export default function Nav() {
  const { w, href, lang, switchTo, t } = useWords(), { pathname } = useLocation(), path = stripLang(pathname), nav = useNavigate(), { towers } = useBrief();
  const [open, setOpen] = useState(false), [solid, setSolid] = useState(false), box = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { const f = () => setSolid(window.scrollY > (document.querySelector<HTMLElement>("[data-open]")?.offsetHeight ?? 60) - 60); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, [pathname]);
  useEffect(() => {
    if (!open) return; hold(true); box.current?.querySelector("a")?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } if (e.key === "Tab" && box.current) { const all = [btn.current!, ...box.current.querySelectorAll<HTMLElement>("a,button")], i = all.indexOf(document.activeElement as HTMLElement); if (e.shiftKey && i <= 0) { e.preventDefault(); all[all.length - 1].focus(); } else if (!e.shiftKey && i === all.length - 1) { e.preventDefault(); all[0].focus(); } } };
    const wide = matchMedia("(min-width: 1080px)"), shut = () => wide.matches && setOpen(false); wide.addEventListener("change", shut); document.addEventListener("keydown", key);
    return () => { hold(false); document.removeEventListener("keydown", key); wide.removeEventListener("change", shut); };
  }, [open]);
  const here = (p: string) => (path.startsWith(p.split("/").slice(0, 2).join("/")) ? "page" : undefined);
  const language = <a className="nav-lang" href={import.meta.env.BASE_URL.replace(/\/$/, "") + switchTo} lang={lang === "ar" ? "en" : "ar"} data-lang="" aria-label={t.nav.langLabel} onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); nav(switchTo, { replace: true, preventScrollReset: true }); }}>{w.nav.lang}</a>;
  return (
    <header className={`nav ${solid ? "is-solid" : ""} ${open ? "is-open" : ""}`} data-place="nav">
      <a className="skip" href="#main">{w.nav.skip}</a>
      <Go to={href("/")} className="nav-mark" aria-label={w.nav.home}><img src={pub("/brand/mark.png")} alt="" width="40" height="40" /><span>{lang === "ar" ? "جوهرة الشويخ" : "Jawhara Al-Shuwaikh"}</span></Go>
      <nav className="nav-links" aria-label={w.nav.menu}>{PAGES.map(([k, p]) => <Go key={k} to={href(p)} aria-current={here(p)}>{w.nav[k]}</Go>)}</nav>
      <div className="nav-end">
        {towers.length > 0 && <Go className="nav-list" to={href("/shortlist")}>{w.nav.list}<b>{num(lang, towers.length)}</b></Go>}
        {language}
        <button ref={btn} type="button" className="nav-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}><span>{open ? w.nav.close : w.nav.menu}</span><i /></button>
      </div>
      <div id="menu" className="menu" ref={box} inert={!open}>
        <ul>{PAGES.map(([k, p], i) => <li key={k} style={{ "--i": PAGES.length - i } as React.CSSProperties}><Go to={href(p)} aria-current={here(p)}><small>{num(lang, PAGES.length - i)}</small>{w.nav[k]}</Go></li>)}</ul>
        <div className="menu-foot"><a className="btn" href={wa(t.wa.general)} target="_blank" rel="noopener noreferrer"><Icon n="wa" />{w.wa}</a><a className="btn is-line" href={site.phone.href}><Icon n="call" /><bdi dir="ltr">{site.phone.display}</bdi></a></div>
      </div>
    </header>
  );
}
