import { Link } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import { site } from "../data/site";
import { landings } from "../data/landings";
import { properties } from "../data/properties";
import { useNeed } from "../lib/need";
import { useNeedMessage } from "../lib/need-message";
import { scrollToTop } from "../lib/motion";
import { measured } from "../lib/track";
import { waLink } from "../lib/wa";
import Go from "./Go";
import { Ltr, Mark } from "./Bits";

export default function Footer() {
  const { t, href, pick, switchTo, lang } = useI18n(), { need, towers } = useNeed(), msg = useNeedMessage(need, towers), f = t.footer;
  return (
    <footer className="footer on-ink" data-place="footer">
      <div className="wrap footer-top">
        <div className="footer-call">
          <p>{pick(site.division)}</p>
          <a className="footer-phone display" href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a>
          <div className="footer-direct">
            {site.whatsapp.enabled && <a className="ulink" href={waLink(msg)} target="_blank" rel="noopener noreferrer">{t.contact.wa}</a>}
            <a className="ulink" href={site.mobile.href}><Ltr>{site.mobile.display}</Ltr></a>
            <a className="ulink" href={`mailto:${site.email}`}>{site.email}</a>
          </div>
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
