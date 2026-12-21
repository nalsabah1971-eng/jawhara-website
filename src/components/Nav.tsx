import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import { gsap, lockScroll, useMotion } from "../lib/motion";
import { site } from "../data/site";
import { Ltr, Mark } from "./Bits";

export default function Nav() {
  const { t, href, switchHref, lang, pick } = useI18n();
  const { reduced } = useMotion();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const links = [
    { to: href("/portfolio"), label: t.nav.portfolio },
    { to: href("/leasing"), label: t.nav.leasing },
    { to: href("/about"), label: t.nav.about },
    { to: href("/contact"), label: t.nav.contact },
  ];

  useEffect(() => setOpen(false), [pathname]);

  // The bar steps aside while reading down the page and returns on the first scroll up.
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 240);
      last = y;
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    lockScroll(open);
    document.getElementById("main")?.toggleAttribute("inert", open);
    if (open) {
      el.hidden = false;
      const ctx = gsap.context(() => {
        if (reduced) return;
        gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.8, ease: "expo.inOut" });
        gsap.from(".menu-link .wi", { yPercent: 110, duration: 0.9, stagger: 0.06, delay: 0.25, ease: "expo.out" });
        gsap.from(".menu-foot > *", { autoAlpha: 0, y: 16, stagger: 0.05, delay: 0.5 });
      }, el);
      el.querySelector<HTMLElement>("a")?.focus();
      const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
      window.addEventListener("keydown", onKey);
      return () => { ctx.revert(); window.removeEventListener("keydown", onKey); };
    }
    el.hidden = true;
  }, [open, reduced]);

  return (
    <>
      <a className="skip-link" href="#main">{t.nav.skip}</a>
      <header className={`nav ${hidden && !open ? "is-hidden" : ""}`}>
        <Link to={href("/")} className="nav-brand" aria-label={pick(site.name)}>
          <Mark />
          <span className="nav-word">{pick(site.shortName)}</span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className="nav-link">{l.label}</NavLink>
          ))}
        </nav>
        <div className="nav-tools">
          <a className="nav-lang" href={switchHref} lang={lang === "ar" ? "en" : "ar"} aria-label={t.nav.langLabel}>{t.nav.lang}</a>
          <Link className="nav-cta" to={href("/leasing") + "#brief"}>{t.nav.enquire}</Link>
          <button ref={toggle} className="nav-toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
            <span className="sr-only">{open ? t.nav.close : t.nav.menu}</span>
            <span className="nav-toggle-bars" data-open={open} aria-hidden="true"><i /><i /></span>
          </button>
        </div>
      </header>
      <div id="menu" className="menu on-ink" ref={panel} hidden role="dialog" aria-modal="true" aria-label={t.nav.menu}>
        <nav aria-label="Menu">
          <ul>
            {links.map((l, i) => (
              <li key={l.to}>
                <Link to={l.to} className="menu-link display">
                  <span className="menu-idx num">0{i + 1}</span>
                  <span className="w"><span className="wi">{l.label}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="menu-foot">
          <a href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a>
          <a href={site.mobile.href}><Ltr>{site.mobile.display}</Ltr></a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <a href={switchHref} lang={lang === "ar" ? "en" : "ar"}>{t.nav.lang}</a>
        </div>
      </div>
    </>
  );
}
