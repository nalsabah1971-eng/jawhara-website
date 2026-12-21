import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { properties } from "../data/properties";
import { skyVars, stages } from "../data/stages";
import { site } from "../data/site";
import { useI18n } from "../lib/i18n";
import { gsap, lockScroll, useMotion } from "../lib/motion";
import { lines, rise } from "../lib/reveal";
import Cutout from "./Cutout";
import Go from "./Go";
import { Line, Ltr, Mark } from "./Bits";

export default function Nav() {
  const { t, href, switchTo, lang, pick } = useI18n();
  const { reduced } = useMotion();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [bar, setBar] = useState<"top" | "shown" | "hidden">("top");
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const slug = /\/towers\/([^/]+)/.exec(pathname)?.[1];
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
      gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "power4.inOut" });
      gsap.fromTo(".menu-tower", { yPercent: 60 }, { yPercent: 0, duration: 0.9, stagger: 0.04, delay: 0.25, ease: "power4.out" });
      lines(".menu-links .ln-i", { delay: 0.35 }); rise(".menu-foot > *", { delay: 0.55 });
    }, el);
    el.querySelector<HTMLElement>("a")?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
    window.addEventListener("keydown", key);
    return () => { ctx.revert(); window.removeEventListener("keydown", key); lockScroll(false); document.getElementById("main")?.removeAttribute("inert"); };
  }, [open, reduced]);

  const onSky = slug && stages[slug] && bar === "top" && !open;
  return (
    <>
      <a className="skip-link" href="#main">{t.nav.skip}</a>
      <header className={`nav is-${open ? "open" : bar}`} style={onSky ? skyVars(slug) : undefined} data-sky={onSky ? "" : undefined}>
        <Go to={href("/")} className="nav-brand" aria-label={pick(site.name)}><Mark /><span className="nav-word">{pick(site.shortName)}</span></Go>
        <nav className="nav-links" aria-label={t.nav.menu}>
          {links.map(([to, label]) => <NavItem key={to} to={href(to)} label={label} />)}
        </nav>
        <div className="nav-tools">
          <Link className="nav-lang" to={switchTo} lang={lang === "ar" ? "en" : "ar"} aria-label={t.nav.langLabel}>{t.nav.lang}</Link>
          <Go className="nav-cta" to={href("/leasing") + "#brief"}>{t.nav.enquire}</Go>
          <button ref={toggle} className="nav-toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>{open ? t.nav.close : t.nav.menu}</button>
        </div>
      </header>
      <div id="menu" className="menu" ref={panel} hidden={!open} role="dialog" aria-modal="true" aria-label={t.nav.menu}>
        <ul className="menu-towers">
          {properties.map((p) => (
            <li key={p.slug} style={skyVars(p.slug)}>
              <Go to={href(`/towers/${p.slug}`)}><span className="menu-name">{pick(stages[p.slug].name)}</span><span className="menu-tower"><Cutout slug={p.slug} sizes="90px" /></span></Go>
            </li>
          ))}
        </ul>
        <nav className="menu-links display" aria-label={t.nav.menu}>
          {links.map(([to, label]) => <Go key={to} to={href(to)}><Line>{label}</Line></Go>)}
        </nav>
        <div className="menu-foot">
          <a href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </div>
      </div>
    </>
  );
}

function NavItem({ to, label }: { to: string; label: string }) {
  const { pathname } = useLocation();
  const on = pathname.replace(/\/$/, "") === to || (/portfolio$/.test(to) && /\/towers\//.test(pathname));
  return <Go to={to} className={`nav-link ${on ? "is-on" : ""}`} aria-current={on ? "page" : undefined}>{label}</Go>;
}
