import { useEffect, useId, useState, type FormEvent, type InputHTMLAttributes } from "react";
import { properties } from "@data/properties";
import { site, spaceTypeLabels } from "@data/site";
import type { SpaceType } from "@data/types";
import { plain } from "@shared/text";
import { attribution, track } from "@shared/track";
import { setBrief, useBrief } from "../lib/brief";
import { monthName, useWords, wa } from "../lib/use";
import Icon from "./Icon";

type Kind = "enquiry" | "viewing";
/** There is no pretended "sent". With VITE_ENQUIRY_ENDPOINT the form is posted and the real answer shown; without it the message opens in the visitor's own WhatsApp or email. */
export default function Enquiry() {
  const { t, pick, lang } = useWords(), f = t.form, uid = useId(), b = useBrief();
  const [kind, setKind] = useState<Kind>("enquiry"), [v, setV] = useState({ name: "", company: "", phone: "", email: "", date: "", message: "", website: "" }), [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed" | "email" | "wa">("idle"), [today, setToday] = useState<string>();
  useEffect(() => { setToday(new Date().toISOString().slice(0, 10)); if (new URLSearchParams(window.location.search).get("kind") === "viewing") setKind("viewing"); }, []);
  const sep = lang === "ar" ? "، " : ", ", names = b.towers.flatMap((s) => properties.filter((p) => p.slug === s)).map((p) => pick(p.name)).join(sep), subject = plain(`${kind === "viewing" ? f.subjectViewing : f.subjectEnquiry}${names ? ` — ${names}` : ""}`);
  const rows = [[f.towers, names], [f.space, b.space ? pick(spaceTypeLabels[b.space]) : ""], [f.area, b.area], [f.budget, b.budget], [f.timing, monthName(lang, b.move)], [f.date, kind === "viewing" ? v.date : ""], [f.name, v.name], [f.company, v.company], [f.phone, v.phone], [f.email, v.email]];
  const message = plain([f.msgHello, "", kind === "viewing" ? f.msgViewing : f.msgEnquiry, "", ...rows.filter(([, x]) => x).map(([k, x]) => `${k}: ${x}`), ...(v.message ? ["", v.message] : [])].join("\n")), mailto = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  const handed = (channel: "whatsapp" | "email") => { setStatus(channel === "whatsapp" ? "wa" : "email"); track("enquiry_handoff", { channel, kind, tower: b.towers.join(",") }); if (kind === "viewing") track("viewing_request", { status: "handoff", channel, tower: b.towers.join(",") }); };
  const check = (e: React.MouseEvent<HTMLAnchorElement>, c: "whatsapp" | "email") => { if (e.currentTarget.closest("form")?.reportValidity()) handed(c); else e.preventDefault(); };
  async function submit(e: FormEvent) {
    e.preventDefault(); if (!site.enquiryEndpoint) { window.open(wa(message), "_blank", "noopener"); handed("whatsapp"); return; } if (v.website) return; setStatus("sending");
    try {
      const { website: _, ...fields } = v, res = await fetch(site.enquiryEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ kind, towers: b.towers, space: b.space, area: b.area, budget: b.budget, timing: b.move, parking: b.parking, ...fields, lang, subject, message, page: window.location.pathname, source: attribution() }) });
      setStatus(res.ok ? "sent" : "failed"); if (res.ok) { track("enquiry_submitted", { kind, tower: b.towers.join(",") }); if (kind === "viewing") track("viewing_request", { status: "confirmed", tower: b.towers.join(",") }); }
    } catch { setStatus("failed"); }
  }
  const input = (k: keyof typeof v, label: string, x: InputHTMLAttributes<HTMLInputElement> = {}) => <label className="field"><span>{label}{!x.required && <small> {f.optional}</small>}</span><input id={`${uid}${k}`} value={v[k]} onChange={(e) => setV((s) => ({ ...s, [k]: e.target.value }))} autoComplete="off" {...x} /></label>;
  if (status === "sent") return <p className="said" role="status">{f.sent}</p>;
  return (
    <form className="enq" onSubmit={submit} data-place="form">
      <fieldset className="opts"><legend>{f.kind}</legend>{(["enquiry", "viewing"] as const).map((k) => <label key={k} className="opt"><input type="radio" name={`${uid}kind`} checked={kind === k} onChange={() => setKind(k)} /><span>{k === "enquiry" ? f.kindEnquiry : f.kindViewing}</span></label>)}</fieldset>
      <fieldset className="opts"><legend>{f.towers}</legend>{properties.map((p) => <label key={p.slug} className="opt"><input type="checkbox" checked={b.towers.includes(p.slug)} onChange={() => setBrief({ towers: b.towers.includes(p.slug) ? b.towers.filter((s) => s !== p.slug) : [...b.towers, p.slug] })} /><span>{pick(p.name)}</span></label>)}</fieldset>
      <div className="fields">
        {input("name", f.name, { required: true, autoComplete: "name" })}{input("phone", f.phone, { required: true, type: "tel", dir: "ltr", autoComplete: "tel", pattern: "[+0-9٠-٩ \\-\\(\\)]{8,20}", title: f.phoneHint })}
        {input("company", f.company, { autoComplete: "organization" })}{input("email", f.email, { type: "email", dir: "ltr", autoComplete: "email" })}
        <label className="field"><span>{f.space}</span><select value={b.space} onChange={(e) => setBrief({ space: e.target.value as SpaceType | "" })}><option value="">{f.anySpace}</option>{(Object.keys(spaceTypeLabels) as SpaceType[]).map((s) => <option key={s} value={s}>{pick(spaceTypeLabels[s])}</option>)}</select></label>
        {kind === "viewing" ? input("date", f.date, { type: "date", min: today }) : <label className="field"><span>{f.area}<small> {f.optional}</small></span><input inputMode="numeric" maxLength={6} value={b.area} onChange={(e) => setBrief({ area: e.target.value.replace(/[^0-9٠-٩]/g, "") })} /></label>}
        <label className="field is-wide"><span>{f.message}<small> {f.optional}</small></span><textarea rows={3} value={v.message} onChange={(e) => setV((s) => ({ ...s, message: e.target.value }))} /></label>
      </div>
      <input className="trap" tabIndex={-1} aria-hidden="true" autoComplete="off" name="website" value={v.website} onChange={(e) => setV((s) => ({ ...s, website: e.target.value }))} />
      <details><summary>{f.preview}</summary><pre dir="auto">{message}</pre></details>
      {!site.enquiryEndpoint && <p className="note">{f.handoff}</p>}
      {(status === "email" || status === "wa") && <p className="said" role="status">{status === "wa" ? f.handedWa : f.handedEmail}</p>}{status === "failed" && <p className="said is-bad" role="alert">{f.failed}</p>}
      <div className="row">
        {site.enquiryEndpoint && <button className="btn" type="submit" disabled={status === "sending"}>{status === "sending" ? f.sending : f.submit}</button>}
        <a className={`btn ${site.enquiryEndpoint ? "is-line" : ""}`} href={wa(message)} target="_blank" rel="noopener noreferrer" onClick={(e) => check(e, "whatsapp")}><Icon n="wa" />{f.sendWhatsApp}</a><a className="btn is-line" href={mailto} onClick={(e) => check(e, "email")}><Icon n="mail" />{f.sendEmail}</a>
      </div>
    </form>
  );
}
