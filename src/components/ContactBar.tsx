import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import { bySlug } from "../data/properties";
import Ask from "./Ask";

/** Once the first screen is behind, WhatsApp stays one press away. Steps aside where the page itself shows such a button. */
export default function ContactBar() {
  const { t } = useI18n(), { pathname } = useLocation(), [on, setOn] = useState(false), tower = bySlug(/\/towers\/([^/]+)/.exec(pathname)?.[1]);
  useEffect(() => {
    const check = () => {
      const near = (q: string) => [...document.querySelectorAll(q)].some((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight * 0.85 && r.bottom > innerHeight * 0.15; });
      setOn(scrollY > innerHeight * 0.7 && !document.querySelector(".tray.is-on") && !near(".seven, .ask, .closing, .footer, .spaces" + (innerWidth < 900 ? "" : ", .ft")));
    };
    check(); addEventListener("scroll", check, { passive: true }); addEventListener("resize", check); return () => { removeEventListener("scroll", check); removeEventListener("resize", check); };
  }, [pathname]);
  return <div className={`cbar ${on ? "is-on" : ""}`} inert={!on} data-place="bar"><Ask towers={tower ? [tower.slug] : undefined}>{t.tower.wa}</Ask></div>;
}
