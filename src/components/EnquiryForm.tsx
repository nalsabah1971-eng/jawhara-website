import { useEffect, useId, useState, type FormEvent, type HTMLAttributes } from "react";
import { properties } from "../data/properties";
import { site, spaceTypeLabels } from "../data/site";
import type { SpaceType } from "../data/types";
import { useI18n } from "../lib/i18n";
import { setNeed, setTowers, useNeed } from "../lib/need";
import { plain } from "../lib/text";
import { attribution, track } from "../lib/track";
import { waLink } from "../lib/wa";
import { Arrow } from "./Bits";

type Kind = "enquiry" | "viewing" | "plans";

/**
 * Leasing enquiry / viewing request. The towers, the kind of space and the area are the ones already chosen elsewhere on the site.
 * There is no fake "sent" state. Two honest modes:
 *  1. VITE_ENQUIRY_ENDPOINT set → JSON POST, real success / failure reported.
 *  2. Otherwise → the composed message is handed to the visitor's own WhatsApp or e-mail app.
 * `tower`: on a tower's own page the form is about that tower.
 */
export default function EnquiryForm({ tower, kind: first = "enquiry" }: { tower?: string; kind?: Kind }) {
  const { t, pick, lang } = useI18n(), f = t.form, uid = useId();
  const { need, towers: chosen, unit: asked } = useNeed(), towers = tower ? [tower] : chosen;
  const [unitTower, unit = ""] = asked && towers.includes(asked.split("/")[0]) ? [asked.slice(0, asked.indexOf("/")), asked.slice(asked.indexOf("/") + 1)] : [];
  const [kind, setKind] = useState<Kind>(first);
  const [v, setV] = useState({ name: "", company: "", phone: "", email: "", budget: "", timing: "", date: "", message: "", website: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed" | "email" | "wa">("idle");
  const [copied, setCopied] = useState(false);
  const [today, setToday] = useState<string>(); // after mount: the page itself is rendered at build time
  useEffect(() => { if (asked) setKind("viewing"); }, [asked]);
  useEffect(() => { const on = (e: Event) => setKind((e as CustomEvent<Kind>).detail); addEventListener("jawhara:kind", on); return () => removeEventListener("jawhara:kind", on); }, []);
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);

  const names = towers.flatMap((s) => properties.filter((p) => p.slug === s)).map((p) => pick(p.name));
  const subject = plain(`${kind === "viewing" ? f.subjectViewing : kind === "plans" ? f.subjectPlans : f.subjectEnquiry}${names.length ? ` — ${names.join(lang === "ar" ? "، " : ", ")}` : ""}`);
  const rows: Array<[string, string]> = [
    [f.towers, names.join(lang === "ar" ? "، " : ", ")], [t.units.asked, unit && unitTower ? `${unit}${towers.length > 1 ? ` (${pick(properties.find((p) => p.slug === unitTower)!.name)})` : ""}` : ""], [f.space, need.space ? pick(spaceTypeLabels[need.space]) : ""], [f.area, need.area],
    [f.budget, v.budget], [f.date, kind === "viewing" ? v.date : ""], [f.timing, v.timing],
    [f.name, v.name], [f.company, v.company], [f.phone, v.phone], [f.email, v.email],
  ];
  const message = plain([f.msgHello, "", kind === "viewing" ? f.msgViewing : kind === "plans" ? f.msgPlans : f.msgEnquiry, "", ...rows.filter(([, x]) => x).map(([k, x]) => `${k}: ${x}`), ...(v.message ? ["", v.message] : [])].join("\n"));
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  const valid = (el: Element) => !!el.closest("form")?.reportValidity();

  /** The message is now in the visitor's own app. Whether it is sent is not known here, and is not counted as an enquiry. */
  const handed = (channel: "whatsapp" | "email") => {
    setStatus(channel === "whatsapp" ? "wa" : "email");
    track("enquiry_handoff", { channel, kind, tower: towers.join(",") });
    if (kind === "viewing") track("viewing_request", { status: "handoff", channel, tower: towers.join(",") });
  };
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!site.enquiryEndpoint) { if (site.whatsapp.enabled) window.open(waLink(message), "_blank", "noopener"); else window.location.href = mailto; handed(site.whatsapp.enabled ? "whatsapp" : "email"); return; }
    if (v.website) return; // filled in only by machines
    setStatus("sending");
    try {
      const { website: _, ...fields } = v;
      // A Google sheet cannot answer the browser's advance question about JSON, so it is sent the same JSON as plain text.
      const sheet = /^https:\/\/script\.google\.com\//.test(site.enquiryEndpoint);
      const stop = new AbortController(), id = window.setTimeout(() => stop.abort(), 30000);
      const res = await fetch(site.enquiryEndpoint, { method: "POST", signal: stop.signal, headers: { "Content-Type": sheet ? "text/plain;charset=utf-8" : "application/json", ...(sheet ? {} : { Accept: "application/json" }) }, body: JSON.stringify({ kind, towers, unit: unit && `${unitTower}/${unit}`, space: need.space, area: need.area, ...fields, lang, subject, summary: message, page: window.location.pathname, source: attribution() }) });
      const answer = await res.json().catch(() => null) as { ok?: boolean } | null; clearTimeout(id);
      // "Received" is said only when the other side has said so. A sheet answers 200 even when it fails, so there the word "ok" is required.
      const ok = res.ok && (sheet ? answer?.ok === true : answer?.ok !== false);
      setStatus(ok ? "sent" : "failed");
      if (ok) { track("enquiry_submitted", { kind, tower: towers.join(",") }); if (kind === "viewing") track("viewing_request", { status: "confirmed", tower: towers.join(",") }); }
    } catch { setStatus("failed"); }
  }

  const id = (k: string) => `${uid}-${k}`;
  const input = (k: keyof typeof v, label: string, extra: Partial<React.InputHTMLAttributes<HTMLInputElement>> & HTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field"><label htmlFor={id(k)}>{label}{!extra.required && <small> {f.optional}</small>}</label><input id={id(k)} value={v[k]} onChange={(e) => setV((s) => ({ ...s, [k]: e.target.value }))} autoComplete="off" {...extra} /></div>
  );
  if (status === "sent") return <p className="form-status is-ok" role="status">{f.sent}</p>;

  return (
    <form className="form" onSubmit={submit} data-place="form">
      <fieldset className="form-seg">
        <legend>{f.kind}</legend>
        {(["enquiry", "viewing", "plans"] as const).map((k) => <label key={k} className={`chip ${kind === k ? "is-on" : ""}`}><input type="radio" name={id("kind")} checked={kind === k} onChange={() => setKind(k)} />{k === "enquiry" ? f.kindEnquiry : k === "viewing" ? f.kindViewing : f.kindPlans}</label>)}
      </fieldset>
      {!tower && (
        <fieldset className="form-seg">
          <legend>{f.towers}</legend>
          {properties.map((p) => <label key={p.slug} className={`chip ${towers.includes(p.slug) ? "is-on" : ""}`}><input type="checkbox" checked={towers.includes(p.slug)} onChange={() => { if (!towers.includes(p.slug)) track("property_select", { tower: p.slug }); setTowers(towers.includes(p.slug) ? towers.filter((s) => s !== p.slug) : [...towers, p.slug]); }} />{pick(p.name)}</label>)}
        </fieldset>
      )}
      <div className="form-grid">
        <div className="field">
          <label htmlFor={id("space")}>{f.space}</label>
          <select id={id("space")} value={need.space} onChange={(e) => setNeed({ ...need, space: e.target.value as SpaceType | "" })}>
            <option value="">{f.anySpace}</option>
            {(Object.keys(spaceTypeLabels) as SpaceType[]).map((s) => <option key={s} value={s}>{pick(spaceTypeLabels[s])}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor={id("area")}>{f.area}<small> {f.optional}</small></label>
          <input id={id("area")} inputMode="numeric" maxLength={5} value={need.area} onChange={(e) => setNeed({ ...need, area: e.target.value.replace(/[^0-9٠-٩]/g, "") })} autoComplete="off" />
        </div>
        {input("budget", f.budget, { inputMode: "numeric" })}
        {kind === "viewing" ? input("date", f.date, { type: "date", min: today }) : input("timing", f.timing)}
        {input("name", f.name, { required: true, autoComplete: "name" })}
        {input("phone", f.phone, { required: true, type: "tel", dir: "ltr", autoComplete: "tel", pattern: "[+0-9٠-٩ \\-\\(\\)]{8,20}", title: f.phoneHint })}
      </div>
      <details className="form-more">
        <summary>{f.more}</summary>
        <div className="form-grid">
          {kind === "viewing" && input("timing", f.timing)}
          {input("company", f.company, { autoComplete: "organization" })}
          {input("email", f.email, { type: "email", dir: "ltr", autoComplete: "email" })}
          <div className="field is-wide"><label htmlFor={id("message")}>{f.message}<small> {f.optional}</small></label><textarea id={id("message")} rows={3} value={v.message} onChange={(e) => setV((s) => ({ ...s, message: e.target.value }))} /></div>
        </div>
      </details>
      <input className="form-trap" tabIndex={-1} aria-hidden="true" autoComplete="off" name="website" value={v.website} onChange={(e) => setV((s) => ({ ...s, website: e.target.value }))} />
      <details className="form-preview"><summary>{f.preview}</summary><pre dir="auto">{message}</pre></details>

      {!site.enquiryEndpoint && <p className="form-note muted">{f.handoff}</p>}
      {(status === "email" || status === "wa") && <p className="form-status is-ok" role="status">{status === "wa" ? f.handedWa : f.handedEmail}</p>}
      {status === "failed" && <p className="form-status is-bad" role="alert">{f.failed}</p>}
      <div className="form-actions">
        {site.enquiryEndpoint
          ? <button className="btn" type="submit" disabled={status === "sending"}>{status === "sending" ? f.sending : f.submit}<Arrow /></button>
          : site.whatsapp.enabled && <a className="btn" href={waLink(message)} target="_blank" rel="noopener noreferrer" onClick={(e) => { if (valid(e.currentTarget)) handed("whatsapp"); else e.preventDefault(); }}>{f.sendWhatsApp}<Arrow /></a>}
        {site.enquiryEndpoint && site.whatsapp.enabled && <a className="btn ghost" href={waLink(message)} target="_blank" rel="noopener noreferrer" onClick={(e) => { if (valid(e.currentTarget)) handed("whatsapp"); else e.preventDefault(); }}>{f.sendWhatsApp}</a>}
        <a className="btn ghost" href={mailto} onClick={(e) => { if (valid(e.currentTarget)) handed("email"); else e.preventDefault(); }}>{f.sendEmail}</a>
        <button type="button" className="ulink" onClick={async () => { try { await navigator.clipboard.writeText(message); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard unavailable */ } }}><span aria-live="polite">{copied ? f.copied : f.copy}</span></button>
      </div>
    </form>
  );
}
