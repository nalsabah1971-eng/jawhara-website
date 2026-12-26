import { useState } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import { site } from "../data/site";
import { landings } from "../data/landings";
import { properties } from "../data/properties";
import { scrollToTop } from "../lib/motion";
import { measured } from "../lib/track";
import Ask from "./Ask";
import Go from "./Go";
import { Ltr, Mark } from "./Bits";

/** For those who would rather save the number, or write from another telephone. */
function CopyNumber() {
  const { t } = useI18n(), [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(site.whatsapp.display); } catch {
      const a = document.createElement("textarea"); a.value = site.whatsapp.display; a.style.cssText = "position:fixed;top:0;opacity:0"; document.body.appendChild(a); a.select(); const ok = document.execCommand("copy"); a.remove(); if (!ok) return;
    }
    setDone(true); window.setTimeout(() => setDone(false), 2600);
  };
  return <p className="footer-copy"><button type="button" className="ulink" onClick={() => void copy()}>{t.footer.copy}</button><span role="status">{done ? t.footer.copied : ""}</span></p>;
}

export default function Footer() {
  const { t, href, pick, switchTo, lang } = useI18n(), f = t.footer;
  return (
    <footer className="footer on-ink" data-place="footer">
      <div className="wrap footer-top">
        <div className="footer-call">
          <p>{t.contact.wa}</p>
          <Ask className="footer-phone display" icon={false} label={`${t.tower.wa}: ${site.whatsapp.display}`}><Ltr>{site.whatsapp.display}</Ltr></Ask>
          <Ask>{t.tower.wa}</Ask>
          <CopyNumber />
          <address><a href={site.maps} target="_blank" rel="noopener noreferrer">{pick(site.headquarters)}</a></address>
        </div>
        <nav className="footer-cols" aria-label={pick(site.name)}>
          <ul>{properties.map((p) => <li key={p.slug}><Go to={href(`/towers/${p.slug}`)}>{pick(p.name)}</Go></li>)}</ul>
          <ul>{landings.map((l) => <li key={l.slug}><Go to={href(`/${l.slug}`)}>{pick(l.h1)}</Go></li>)}</ul>
          <ul>
            <li><Go to={href("/portfolio")}>{t.nav.portfolio}</Go></li>
            <li><Go to={href("/leasing")}>{t.nav.leasing}</Go></li>
            <li><Go to={href("/about")}>{t.nav.about}</Go></li>
            <li><Go to={href("/contact")}>{t.nav.contact}</Go></li>
            <li><a href={site.instagram} target="_blank" rel="noopener noreferrer">{f.instagram}</a></li>
            <li><Link to={switchTo} data-lang lang={lang === "ar" ? "en" : "ar"}>{t.nav.lang}</Link></li>
          </ul>
        </nav>
      </div>
      <div className="wrap footer-base">
        <p className="footer-brand"><Mark /><span>{pick(site.name)}<bdi lang={lang === "ar" ? "en" : "ar"}>{site.name[lang === "ar" ? "en" : "ar"]}</bdi></span></p>
        <span>© <span suppressHydrationWarning>{new Date().getFullYear()}</span>. {f.rights}</span>
        <Go to={href("/privacy")}>{f.privacy}</Go>
        {measured && <button type="button" onClick={() => window.dispatchEvent(new Event("jawhara:consent"))}>{f.cookies}</button>}
        <button type="button" onClick={() => scrollToTop(false)}>{f.top}</button>
      </div>
    </footer>
  );
}
