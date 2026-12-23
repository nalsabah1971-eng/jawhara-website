import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { site } from "../data/site";
import { useI18n } from "../lib/i18n";
import { bySlug } from "../data/properties";
import { useNeed } from "../lib/need";
import { useNeedMessage } from "../lib/need-message";
import { waLink } from "../lib/wa";

/** Phones: once the first screen is behind, the leasing team stays one tap away. Steps aside where the page itself offers the form or the footer. */
export default function ContactBar() {
  const { t } = useI18n(), { need, towers } = useNeed();
  const { pathname } = useLocation();
  const [on, setOn] = useState(false);
  const slug = /\/towers\/([^/]+)/.exec(pathname)?.[1], tower = bySlug(slug), msg = useNeedMessage(need, tower ? [tower.slug] : towers);
  useEffect(() => {
    const check = () => {
      const near = (q: string) => { const r = document.querySelector(q)?.getBoundingClientRect(); return !!r && r.top < innerHeight * 0.8 && r.bottom > innerHeight * 0.2; };
      setOn(scrollY > innerHeight * 0.85 && !near("#brief, #enquire") && !near(".rw") && !near(".closing") && !near(".ls-pick") && !document.querySelector(".tray.is-on") && !near(".footer"));
    };
    check(); addEventListener("scroll", check, { passive: true }); return () => removeEventListener("scroll", check);
  }, [pathname]);
  return (
    <div className={`cbar ${on ? "is-on" : ""}`} inert={!on} data-place="bar">
      <a href={site.phone.href}>{t.contact.call}</a>
      {site.whatsapp.enabled && <a className="is-main" href={waLink(msg)} target="_blank" rel="noopener noreferrer">{t.contact.wa}</a>}
    </div>
  );
}
