import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { site } from "../data/site";
import { useI18n } from "../lib/i18n";
import Go from "./Go";

/** Phones: the leasing team is always one tap away. Steps aside where the page itself offers the form. */
export default function ContactBar() {
  const { t, href } = useI18n();
  const { pathname } = useLocation();
  const [on, setOn] = useState(false);
  const slug = /\/towers\/([^/]+)/.exec(pathname)?.[1];
  useEffect(() => {
    const check = () => {
      const form = document.querySelector("#brief, #enquire")?.getBoundingClientRect(), foot = document.querySelector(".footer")?.getBoundingClientRect();
      const near = (r?: DOMRect) => !!r && r.top < innerHeight * 0.8 && r.bottom > 0;
      setOn(scrollY > innerHeight * 0.5 && !near(form) && !near(foot));
    };
    check(); addEventListener("scroll", check, { passive: true }); return () => removeEventListener("scroll", check);
  }, [pathname]);
  return (
    <div className={`cbar ${on ? "is-on" : ""}`} inert={!on}>
      <a href={site.phone.href}>{t.contact.call}</a>
      {site.whatsapp.enabled && <a href={`https://wa.me/${site.whatsapp.number}`} target="_blank" rel="noopener noreferrer">{t.contact.wa}</a>}
      <Go className="is-main" to={href(slug ? `/leasing?tower=${slug}` : "/leasing") + "#brief"}>{t.nav.enquire}</Go>
    </div>
  );
}
