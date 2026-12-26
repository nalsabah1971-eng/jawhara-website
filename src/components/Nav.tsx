import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { properties } from "../data/properties";
import { stages } from "../data/stages";
import { site } from "../data/site";
import { toneOf } from "../lib/tone";
import { useI18n } from "../lib/i18n";
import { gsap, lockScroll, useMotion } from "../lib/motion";
import { lines, rise } from "../lib/reveal";
import Ask from "./Ask";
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
  /** Light over a dark ground, ink on paper. */
  const over = toneOf(pathname);
  const links = [["/portfolio", t.nav.portfolio], ["/leasing", t.nav.leasing], ["/about", t.nav.about]];

  useEffect(() => setOpen(false), [pathname]);

  // Transparent at the top of the page; steps aside while reading down; returns on a solid ground when scrolling up.
  // "jawhara:placed": the page was put at a position (language change, Back). That is not reading down: the bar stays, on a ground of its own.
  useEffect(() => {
    let last = window.scrollY, placed = 0;
    const on = () => {
      const y = window.scrollY, moved = Math.abs(y - last) > 6;
      if (y < 40) setBar("top"); else if (performance.now() - placed < 400) setBar("shown"); else setBar((b) => (moved ? (y > last ? "hidden" : "shown") : b === "top" ? "shown" : b));
      last = y;
    };
    const put = () => { placed = performance.now(); on(); };
    on(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("jawhara:placed", put);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("jawhara:placed", put); };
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
      <header className={`nav is-${open ? "open" : bar} `} data-over={over}>
        <Go to={href("/")} className="nav-brand"><Mark /><span className="nav-word display">{lang === "ar" ? "جوهرة الشويخ" : "Jawhara Al-Shuwaikh"}<small>{t.nav.brand}</small></span></Go>
        <nav className="nav-links" aria-label={t.nav.menu}>
          {links.map(([to, label]) => <NavItem key={to} to={href(to)} label={label} />)}
        </nav>
        <div className="nav-tools">
          <Link className="nav-lang" data-lang to={switchTo} lang={lang === "ar" ? "en" : "ar"} aria-label={t.nav.langLabel}>{t.nav.lang}</Link>
          <span data-place="nav"><Ask className="nav-cta">{t.nav.enquire}</Ask></span>
          <button ref={toggle} className="nav-toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>{open ? t.nav.close : t.nav.menu}</button>
        </div>
      </header>
      <div id="menu" className="menu" ref={panel} hidden={!open} role="dialog" aria-modal="true" aria-label={t.nav.menu}>
        <nav className="menu-links display" aria-label={t.nav.menu}>
          {links.map(([to, label]) => <Go key={to} to={href(to)}><Line>{label}</Line></Go>)}
        </nav>
        <ul className="menu-towers">{properties.map((p) => <li key={p.slug}><Go to={href(`/towers/${p.slug}`)}>{pick(stages[p.slug].name)}</Go></li>)}</ul>
        <div className="menu-foot" data-place="menu">
          <Ask>{t.nav.enquire}</Ask><Ltr>{site.whatsapp.display}</Ltr>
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
