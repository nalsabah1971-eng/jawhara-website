import { useEffect, useId, useMemo, useState, type FormEvent } from "react";
import { properties } from "../data/properties";
import { site, spaceTypeLabels } from "../data/site";
import type { SpaceType } from "../data/types";
import { useI18n } from "../lib/i18n";
import { plain } from "../lib/text";
import { waLink } from "../lib/wa";
import { Arrow } from "./Bits";

type Kind = "enquiry" | "viewing";
interface Props { towers?: string[]; onTowersChange?: (slugs: string[]) => void; kind?: Kind; space?: SpaceType | ""; area?: string; lockTower?: boolean }

/**
 * Leasing enquiry / viewing request.
 * There is no fake "sent" state. Two honest modes:
 *  1. VITE_ENQUIRY_ENDPOINT set → JSON POST, real success / failure reported.
 *  2. Otherwise → the composed message is handed to the visitor's own e-mail app or WhatsApp.
 */
export default function EnquiryForm({ towers: towersProp, onTowersChange, kind: kindProp = "enquiry", space: spaceProp = "", area: areaProp = "", lockTower }: Props) {
  const { t, pick, lang } = useI18n();
  const f = t.form;
  const uid = useId();
  const [kind, setKind] = useState<Kind>(kindProp);
  const [own, setOwn] = useState<string[]>(towersProp ?? []);
  const towers = onTowersChange ? towersProp ?? [] : own;
  const setTowers = onTowersChange ?? setOwn;
  const [space, setSpace] = useState<string>(spaceProp);
  const [v, setV] = useState({ name: "", company: "", phone: "", email: "", area: areaProp, budget: "", timing: "", date: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed" | "email" | "wa">("idle");
  const [copied, setCopied] = useState(false);
  const [today, setToday] = useState<string>(); // after mount: the page itself is rendered at build time
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);
  useEffect(() => setSpace(spaceProp), [spaceProp]);
  useEffect(() => setV((x) => ({ ...x, area: areaProp })), [areaProp]);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }));

  const names = towers.map((s) => properties.find((p) => p.slug === s)).filter(Boolean).map((p) => pick(p!.name));
  const subject = plain(`${kind === "viewing" ? f.subjectViewing : f.subjectEnquiry}${names.length ? ` — ${names.join(", ")}` : ""}`);
  const message = useMemo(() => {
    const rows: Array<[string, string]> = [
      [f.towers, names.join(lang === "ar" ? "، " : ", ")],
      [f.space, space ? pick(spaceTypeLabels[space as SpaceType]) : ""],
      [f.area, v.area], [f.budget, v.budget],
      [kind === "viewing" ? f.date : f.timing, kind === "viewing" ? v.date : v.timing],
      [f.name, v.name], [f.company, v.company], [f.phone, v.phone], [f.email, v.email],
    ];
    return plain([f.msgHello, "", kind === "viewing" ? f.msgViewing : f.msgEnquiry, "", ...rows.filter(([, val]) => val).map(([k, val]) => `${k}: ${val}`), ...(v.message ? ["", v.message] : [])].join("\n"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v, kind, space, towers.join(), lang]);

  const valid = (form: HTMLFormElement | null) => !!form && form.reportValidity();
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  const wa = waLink(message);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!site.enquiryEndpoint) { window.location.href = mailto; setStatus("email"); return; }
    setStatus("sending");
    try {
      const res = await fetch(site.enquiryEndpoint, {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ kind, towers, space, ...v, lang, subject, message, page: window.location.href }),
      });
      setStatus(res.ok ? "sent" : "failed");
    } catch { setStatus("failed"); }
  }

  function toggleTower(slug: string) { setTowers(towers.includes(slug) ? towers.filter((s) => s !== slug) : [...towers, slug]); }
  const id = (k: string) => `${uid}-${k}`;

  if (status === "sent") return <p className="form-status is-ok" role="status">{f.sent}</p>;

  return (
    <form className="form" onSubmit={submit} noValidate={false}>
      <fieldset className="form-seg">
        <legend>{f.kind}</legend>
        {(["enquiry", "viewing"] as const).map((k) => (
          <label key={k} className={`chip ${kind === k ? "is-on" : ""}`}>
            <input type="radio" name={id("kind")} checked={kind === k} onChange={() => setKind(k)} />{k === "enquiry" ? f.kindEnquiry : f.kindViewing}
          </label>
        ))}
      </fieldset>

      {!lockTower && (
        <fieldset className="form-seg">
          <legend>{f.towers}</legend>
          {properties.map((p) => (
            <label key={p.slug} className={`chip ${towers.includes(p.slug) ? "is-on" : ""}`}>
              <input type="checkbox" checked={towers.includes(p.slug)} onChange={() => toggleTower(p.slug)} />{pick(p.name)}
            </label>
          ))}
        </fieldset>
      )}

      <div className="form-grid">
        <div className="field">
          <label htmlFor={id("space")}>{f.space}</label>
          <select id={id("space")} value={space} onChange={(e) => setSpace(e.target.value)}>
            <option value="">—</option>
            {(Object.keys(spaceTypeLabels) as SpaceType[]).map((s) => <option key={s} value={s}>{pick(spaceTypeLabels[s])}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor={id("area")}>{f.area} <small>{f.optional}</small></label>
          <input id={id("area")} inputMode="numeric" value={v.area} onChange={set("area")} autoComplete="off" />
        </div>
        <div className="field">
          <label htmlFor={id("budget")}>{f.budget} <small>{f.optional}</small></label>
          <input id={id("budget")} inputMode="numeric" value={v.budget} onChange={set("budget")} autoComplete="off" />
        </div>
        {kind === "viewing" ? (
          <div className="field">
            <label htmlFor={id("date")}>{f.date} <small>{f.optional}</small></label>
            <input id={id("date")} type="date" value={v.date} onChange={set("date")} min={today} />
          </div>
        ) : (
          <div className="field">
            <label htmlFor={id("timing")}>{f.timing} <small>{f.optional}</small></label>
            <input id={id("timing")} value={v.timing} onChange={set("timing")} autoComplete="off" />
          </div>
        )}
        <div className="field">
          <label htmlFor={id("name")}>{f.name}</label>
          <input id={id("name")} required value={v.name} onChange={set("name")} autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor={id("company")}>{f.company} <small>{f.optional}</small></label>
          <input id={id("company")} value={v.company} onChange={set("company")} autoComplete="organization" />
        </div>
        <div className="field">
          <label htmlFor={id("phone")}>{f.phone}</label>
          <input id={id("phone")} type="tel" required dir="ltr" value={v.phone} onChange={set("phone")} autoComplete="tel" />
        </div>
        <div className="field">
          <label htmlFor={id("email")}>{f.email} <small>{f.optional}</small></label>
          <input id={id("email")} type="email" dir="ltr" value={v.email} onChange={set("email")} autoComplete="email" />
        </div>
        <div className="field is-wide">
          <label htmlFor={id("message")}>{f.message} <small>{f.optional}</small></label>
          <textarea id={id("message")} rows={3} value={v.message} onChange={set("message")} />
        </div>
      </div>

      <details className="form-preview">
        <summary>{f.preview}</summary>
        <pre dir="auto">{message}</pre>
      </details>

      {!site.enquiryEndpoint && <p className="form-note muted">{f.handoff}</p>}
      {(status === "email" || status === "wa") && <p className="form-status is-ok" role="status">{status === "wa" ? f.handedWa : f.handedEmail}</p>}
      {status === "failed" && <p className="form-status is-bad" role="alert">{f.failed}</p>}

      <div className="form-actions">
        {site.whatsapp.enabled && (
          <a className={`btn ${site.enquiryEndpoint ? "ghost" : ""}`} href={wa} target="_blank" rel="noopener noreferrer" onClick={(e) => { if (!valid(e.currentTarget.closest("form"))) e.preventDefault(); else setStatus("wa"); }}>{f.sendWhatsApp}<Arrow /></a>
        )}
        {site.enquiryEndpoint ? (
          <button className="btn" type="submit" disabled={status === "sending"}>{status === "sending" ? f.sending : f.submit}<Arrow /></button>
        ) : (
          <button className={`btn ${site.whatsapp.enabled ? "ghost" : ""}`} type="submit">{f.sendEmail}<Arrow /></button>
        )}
        {site.enquiryEndpoint && <a className="btn ghost" href={mailto} onClick={(e) => { if (!valid(e.currentTarget.closest("form"))) e.preventDefault(); }}>{f.sendEmail}<Arrow /></a>}
        <button type="button" className="btn ghost" onClick={async () => { try { await navigator.clipboard.writeText(message); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard unavailable */ } }}>
          <span aria-live="polite">{copied ? f.copied : f.copy}</span>
        </button>
      </div>
    </form>
  );
}
