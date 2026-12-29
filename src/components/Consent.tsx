import { useEffect, useState } from "react";
import { useI18n } from "../lib/i18n";
import { agree, allowed, measured, type Consent as Choice } from "../lib/track";
import Go from "./Go";

/** Never shown by itself: it opens from "Cookie settings" at the foot of the page. What applies before a choice is in lib/track.ts (allowed). */
export default function Consent() {
  const { t, href } = useI18n(), c = t.consent;
  const [open, setOpen] = useState(false), [v, setV] = useState<Choice>({ analytics: false, marketing: false });
  useEffect(() => {
    if (!measured) return;
    const again = () => { setV(allowed() ?? { analytics: false, marketing: false }); setOpen(true); };
    window.addEventListener("jawhara:consent", again); return () => window.removeEventListener("jawhara:consent", again);
  }, []);
  if (!open) return null;
  const done = (x: Choice) => { agree(x); setOpen(false); };
  return (
    <section className="consent on-ink" role="region" aria-label={c.title}>
      <p>{c.body} <Go className="ulink" to={href("/privacy")}>{t.footer.privacy}</Go></p>
      {(["analytics", "marketing"] as const).map((k) => <label key={k} className={`chip ${v[k] ? "is-on" : ""}`}><input type="checkbox" checked={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.checked })} />{c[k]}</label>)}
      <div>
        <button type="button" className="btn" onClick={() => done(v)}>{c.save}</button>
        <button type="button" className="btn ghost" onClick={() => done({ analytics: false, marketing: false })}>{c.refuse}</button>
      </div>
    </section>
  );
}
