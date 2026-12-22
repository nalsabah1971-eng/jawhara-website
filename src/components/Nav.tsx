import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { bySlug, properties } from "../data/properties";
import { stages } from "../data/stages";
import { site } from "../data/site";
import { landings } from "../data/landings";
import { stripLang, useI18n } from "../lib/i18n";
import { gsap, lockScroll, useMotion } from "../lib/motion";
import { lines, rise } from "../lib/reveal";
import { useNeed } from "../lib/need";
import { useNeedMessage } from "../lib/need-message";
import { waLink } from "../lib/wa";
import Go from "./Go";
import { Line, Ltr, Mark } from "./Bits";

export default function Nav() {
  const { t, href, switchTo, lang, pick } = useI18n();
  const { need, towers } = useNeed(), msg = useNeedMessage(need, towers);
  const { reduced } = useMotion();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [bar, setBar] = useState<"top" | "shown" | "hidden">("top");
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  /** Pages that open on a photograph carry the navigation in white. */
  const at = stripLang(pathname).replace(/\/$/, ""), dark = at === "" || at === "/about" || landings.some((l) => at === `/${l.slug}`) || !!bySlug(/^\/towers\/([^/]+)$/.exec(at)?.[1]);
  const links = [["/portfolio", t.nav.portfolio], ["/leasing", t.nav.leasing], ["/about", t.nav.about], ["/contact", t.nav.contact]];

  useEffect(() => setOpen(false), [pathname]);

  // Transparent at the top of the page; steps aside while reading down; returns on a solid ground when scrolling up.
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      if (y < 40) setBar("top"); else if (Math.abs(y - last) > 6) setBar(y > last ? "hidden" : "shown");
      last = y;
    };
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [pathname]);

  useEffect(() => {
    const el = panel.current; if (!el || !open) return;
    lockScroll(true);
    document.getElementById("main")?.setAttribute("inert", "");
    const ctx = gsap.context(() => {
      if (reduced) return;
      gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.6, ease: "power3.inOut" });
      lines(".menu-links .ln-i", { delay: 0.22 }); rise(".menu-foot > *", { delay: 0.4 });
    }, el);
    el.querySelector<HTMLElement>("a")?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
    window.addEventListener("keydown", key);
    return () => { ctx.revert(); window.removeEventListener("keydown", key); lockScroll(false); document.getElementById("main")?.removeAttribute("inert"); };
  }, [open, reduced]);

  return (
    <>
      <a className="skip-link" href="#main">{t.nav.skip}</a>
      <header className={`nav is-${open ? "open" : bar} ${dark ? "on-photo" : ""}`}>
        <Go to={href("/")} className="nav-brand"><Mark /><span className="nav-word display">{lang === "ar" ? "جوهرة الشويخ" : "Jawhara Al-Shuwaikh"}<small>{t.nav.brand}</small></span></Go>
        <nav className="nav-links" aria-label={t.nav.menu}>
          {links.map(([to, label]) => <NavItem key={to} to={href(to)} label={label} />)}
        </nav>
        <div className="nav-tools">
          <Link className="nav-lang" data-lang to={switchTo} lang={lang === "ar" ? "en" : "ar"} aria-label={t.nav.langLabel}>{t.nav.lang}</Link>
          <Go className="nav-cta" to={href("/leasing") + "#brief"}>{t.nav.enquire}</Go>
          <button ref={toggle} className="nav-toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>{open ? t.nav.close : t.nav.menu}</button>
        </div>
      </header>
      <div id="menu" className="menu" ref={panel} hidden={!open} role="dialog" aria-modal="true" aria-label={t.nav.menu}>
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
