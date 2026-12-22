import { Link } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import { site } from "../data/site";
import { properties } from "../data/properties";
import { scrollToTop } from "../lib/motion";
import { waLink } from "../lib/wa";
import Go from "./Go";
import { Ltr, Mark } from "./Bits";

export default function Footer() {
  const { t, href, pick, switchTo } = useI18n();
  return (
    <footer className="footer on-ink">
      <div className="wrap footer-top">
        <div className="footer-call">
          <p>{pick(site.division)}</p>
          <a className="footer-phone display" href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a>
          <div className="footer-direct">
            <a className="ulink" href={site.mobile.href}><Ltr>{site.mobile.display}</Ltr></a>
            {site.whatsapp.enabled && <a className="ulink" href={waLink(t.wa.general)} target="_blank" rel="noopener noreferrer">{t.contact.wa}</a>}
            <a className="ulink" href={`mailto:${site.email}`}>{site.email}</a>
          </div>
        </div>
        <nav className="footer-cols" aria-label={pick(site.name)}>
          <ul>{properties.map((p) => <li key={p.slug}><Go to={href(`/towers/${p.slug}`)}>{pick(p.name)}</Go></li>)}</ul>
          <ul>
            <li><Go to={href("/portfolio")}>{t.nav.portfolio}</Go></li>
            <li><Go to={href("/leasing")}>{t.nav.leasing}</Go></li>
            <li><Go to={href("/about")}>{t.nav.about}</Go></li>
            <li><Go to={href("/contact")}>{t.nav.contact}</Go></li>
            <li><a href={site.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><Link to={switchTo} lang={href("/") === "/ar" ? "en" : "ar"}>{t.nav.lang}</Link></li>
          </ul>
          <address>{pick(site.headquarters)}</address>
        </nav>
      </div>
      <div className="wrap footer-base">
        <span className="footer-brand"><Mark />{pick(site.name)}</span>
        <span>© <span suppressHydrationWarning>{new Date().getFullYear()}</span>. {t.footer.rights}</span>
        <button className="ulink" onClick={() => scrollToTop(false)}>{t.footer.top}</button>
      </div>
    </footer>
  );
}
