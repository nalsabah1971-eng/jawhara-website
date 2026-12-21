import { Link } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import { site } from "../data/site";
import { properties } from "../data/properties";
import { scrollToTop } from "../lib/motion";
import { Ltr, Mark } from "./Bits";

export default function Footer() {
  const { t, href, pick, switchHref } = useI18n();
  return (
    <footer className="footer on-ink">
      <div className="wrap footer-top">
        <div className="footer-call">
          <p className="label">{pick(site.division)}</p>
          <a className="footer-phone display" href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a>
          <div className="footer-direct">
            <a className="ulink" href={site.mobile.href}><Ltr>{site.mobile.display}</Ltr></a>
            <a className="ulink" href={`mailto:${site.email}`}>{site.email}</a>
            {site.whatsapp.enabled && <a className="ulink" href={`https://wa.me/${site.whatsapp.number}`} target="_blank" rel="noopener noreferrer">{t.contact.wa}</a>}
          </div>
        </div>
        <nav className="footer-cols" aria-label="Footer">
          <div>
            <p className="label bare muted">{t.nav.portfolio}</p>
            <ul>
              {properties.map((p) => (
                <li key={p.slug}><Link to={href(`/towers/${p.slug}`)}><span className="num muted">{p.index}</span> {pick(p.name)}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label bare muted">{pick(site.shortName)}</p>
            <ul>
              <li><Link to={href("/portfolio")}>{t.nav.portfolio}</Link></li>
              <li><Link to={href("/leasing")}>{t.nav.leasing}</Link></li>
              <li><Link to={href("/about")}>{t.nav.about}</Link></li>
              <li><Link to={href("/contact")}>{t.nav.contact}</Link></li>
              <li><a href={site.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>
              <li><a href={switchHref}>{t.nav.lang}</a></li>
            </ul>
          </div>
          <div>
            <p className="label bare muted">{t.contact.hq}</p>
            <address>{pick(site.headquarters)}</address>
          </div>
        </nav>
      </div>
      <div className="wrap footer-base">
        <span className="footer-brand"><Mark /> {pick(site.name)}</span>
        <span className="muted">© <span className="num">{new Date().getFullYear()}</span> · {t.footer.rights}</span>
        <button className="ulink" onClick={() => scrollToTop(false)}>{t.footer.top} ↑</button>
      </div>
    </footer>
  );
}
