import { useEffect, useState } from "react";
import { useI18n } from "../lib/i18n";
import { agree, consent, measured, type Consent as Choice } from "../lib/track";
import Go from "./Go";

/** Asked only when a measuring service is configured. Refusing is as easy as accepting, and nothing is loaded before the answer. */
export default function Consent() {
  const { t, href } = useI18n(), c = t.consent;
  const [open, setOpen] = useState(false), [detail, setDetail] = useState(false), [v, setV] = useState<Choice>({ analytics: false, marketing: false });
  useEffect(() => {
    if (!measured) return;
    if (!consent()) setOpen(true);
    const again = () => { setV(consent() ?? { analytics: false, marketing: false }); setDetail(true); setOpen(true); };
    window.addEventListener("jawhara:consent", again); return () => window.removeEventListener("jawhara:consent", again);
  }, []);
  // the page makes room for the bar; index.html already did so before the first paint (vite.config.ts)
  useEffect(() => { if (!measured) return; const c = document.documentElement.classList; if (open) c.add("asking"); else if (consent()) { c.remove("asking"); window.dispatchEvent(new Event("resize")); } }, [open]);
  if (!open) return null;
  const done = (x: Choice) => { agree(x); setOpen(false); };
  return (
    <section className="consent on-ink" role="region" aria-label={c.title}>
      <p>{c.body} <Go className="ulink" to={href("/privacy")}>{t.footer.privacy}</Go></p>
      {detail && (["analytics", "marketing"] as const).map((k) => <label key={k} className={`chip ${v[k] ? "is-on" : ""}`}><input type="checkbox" checked={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.checked })} />{c[k]}</label>)}
      <div>
        {detail ? <button type="button" className="btn" onClick={() => done(v)}>{c.save}</button> : <button type="button" className="btn ghost" onClick={() => done({ analytics: true, marketing: true })}>{c.accept}</button>}
        <button type="button" className="btn ghost" onClick={() => done({ analytics: false, marketing: false })}>{c.refuse}</button>
        {!detail && <button type="button" className="ulink" onClick={() => setDetail(true)}>{c.choose}</button>}
      </div>
    </section>
  );
}
