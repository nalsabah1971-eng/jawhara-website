import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { properties } from "@data/properties";
import { site } from "@data/site";
import { stripLang } from "@shared/i18n";
import { agree, consent, measured, track, type Consent as Choice } from "@shared/track";
import { toggleTower, useBrief } from "../lib/brief";
import { useWords, wa } from "../lib/use";
import Go from "./Go";
import Icon from "./Icon";

/** A headline whose lines rise into place. It is readable before, during and without the movement. */
export function Head({ as: T = "h2", children, className = "" }: { as?: "h1" | "h2" | "h3"; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null), [on, set] = useState(false);
  useEffect(() => { const el = ref.current!; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect(); } }, { rootMargin: "0px 0px -8% 0px" }); io.observe(el); return () => io.disconnect(); }, []);
  return <T ref={ref} className={`head ${on ? "is-in" : ""} ${className}`}>{children}</T>;
}
export function Shortlist({ slug, small }: { slug: string; small?: boolean }) {
  const { w, pick } = useWords(), { towers } = useBrief(), on = towers.includes(slug), p = properties.find((x) => x.slug === slug)!;
  return <button type="button" className={`pickb ${on ? "is-on" : ""} ${small ? "is-small" : ""}`} aria-pressed={on} aria-label={`${on ? w.towers.added : w.towers.add}: ${pick(p.name)}`} onClick={() => { if (toggleTower(slug)) track("property_select", { tower: slug }); }}><Icon n={on ? "check" : "plus"} /><span>{on ? w.towers.added : w.towers.add}</span></button>;
}
/** On phones: WhatsApp and telephone within reach of the thumb. */
export function Dock() {
  const { w, t, pick } = useWords(), { pathname } = useLocation(), path = stripLang(pathname), tower = properties.find((p) => path.startsWith(`/towers/${p.slug}`)), { towers } = useBrief(), { href } = useWords();
  const [twice, setTwice] = useState(false); // steps aside while the page's own WhatsApp button is on screen
  useEffect(() => { const seen = new Set<Element>(), io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); setTwice(seen.size > 0); }), id = setTimeout(() => document.querySelectorAll('main a.btn[href*="wa.me"]').forEach((a) => io.observe(a)), 80); setTwice(false); return () => { clearTimeout(id); io.disconnect(); }; }, [pathname]);
  if (/^\/(explore|map|leasing|contact|shortlist)/.test(path)) return null;
  return <div className={`dock ${twice ? "is-away" : ""}`} data-place="dock"><a className="btn" href={wa(tower ? w.tower.msg(pick(tower.name)) : t.wa.general)} target="_blank" rel="noopener noreferrer"><Icon n="wa" />{w.wa}</a><a className="btn is-plain" href={site.phone.href}><Icon n="call" />{w.call}</a>{towers.length > 0 && <Go className="btn is-plain" to={href("/shortlist")}>{w.list.tray(towers.length)}</Go>}</div>;
}
export function Consent() {
  const { t, href } = useWords(), c = t.consent, [open, setOpen] = useState(false), [detail, setDetail] = useState(false), [v, setV] = useState<Choice>({ analytics: false, marketing: false });
  useEffect(() => {
    if (!measured) return; const id = consent() ? 0 : window.setTimeout(() => setOpen(true), 1800);
    const again = () => { setV(consent() ?? { analytics: false, marketing: false }); setDetail(true); setOpen(true); }; window.addEventListener("jawhara:consent", again); return () => { clearTimeout(id); window.removeEventListener("jawhara:consent", again); };
  }, []);
  if (!open) return null; const done = (x: Choice) => { setOpen(false); agree(x); };
  return (
    <section className="consent" role="region" aria-label={c.title}>
      <p>{c.body} <Go to={href("/privacy")}>{t.footer.privacy}</Go></p>
      {detail && (["analytics", "marketing"] as const).map((k) => <label key={k}><input type="checkbox" checked={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.checked })} />{c[k]}</label>)}
      <div>{detail ? <button type="button" className="btn is-line" onClick={() => done(v)}>{c.save}</button> : <button type="button" className="btn is-line" onClick={() => done({ analytics: true, marketing: true })}>{c.accept}</button>}<button type="button" className="btn is-line" onClick={() => done({ analytics: false, marketing: false })}>{c.refuse}</button>{!detail && <button type="button" className="textb" onClick={() => setDetail(true)}>{c.choose}</button>}</div>
    </section>
  );
}
