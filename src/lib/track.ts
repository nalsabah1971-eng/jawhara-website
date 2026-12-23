/**
 * Measurement for advertising. Nothing here runs, loads or stores a cookie unless an ID is configured (.env.example) AND the
 * visitor has agreed. No name, telephone number, e-mail address or message is ever passed to it.
 *
 * A click is a click, not a lead:
 *   whatsapp_click, phone_click, email_click   a contact link was opened
 *   enquiry_handoff                            the composed form was handed to WhatsApp or the mail app; nobody knows if it was sent
 *   viewing_request   {status}                 the same for viewings: "handoff" or "confirmed"
 *   enquiry_submitted                          the form service answered that it has the enquiry. The only verified lead.
 *   property_search, property_view, property_select, language_change
 *   model_open, floor_select, suite_select     used the 3D model (v2)
 */
import { site } from "../data/site";
const env = import.meta.env as Record<string, string | undefined>;
const ids = { gtm: env.VITE_GTM_ID, ga4: env.VITE_GA4_ID, ads: env.VITE_GADS_ID, contact: env.VITE_GADS_LABEL_CONTACT, lead: env.VITE_GADS_LABEL_LEAD, meta: env.VITE_META_PIXEL_ID, clarity: env.VITE_CLARITY_ID };
export const measured = !!(ids.gtm || ids.ga4 || ids.ads || ids.meta || ids.clarity);

export type Event = "whatsapp_click" | "phone_click" | "email_click" | "enquiry_handoff" | "viewing_request" | "enquiry_submitted" | "property_search" | "property_view" | "tower_view" | "tower_open" | "brochure_download" | "property_select" | "language_change" | "model_open" | "floor_select" | "suite_select";
type Params = Record<string, string | number | undefined>;
export interface Consent { analytics: boolean; marketing: boolean }
type Fbq = ((...a: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue: unknown[]; loaded: boolean; version: string; push: unknown; disablePushState: boolean };
declare global { interface Window { dataLayer?: unknown[]; fbq?: Fbq; clarity?: ((...a: unknown[]) => void) & { q?: unknown[] } } }

/* ---------- where the visitor came from ---------- */
const CAMPAIGN = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id", "gclid", "gbraid", "wbraid", "msclkid", "fbclid"];
const SRC = "jawhara:source", OK = "jawhara:consent", DAYS = 90;
export interface Source { params: Record<string, string>; landing: string; at: number }
let source: Source | null = null;
let landed = "";
const read = <T,>(s: Storage, k: string): T | null => { try { return JSON.parse(s.getItem(k) ?? "null") as T | null; } catch { return null; } };
const save = (s: Storage, k: string, v: unknown) => { try { s.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } };
if (typeof window !== "undefined") {
  landed = window.location.href;
  const q = new URLSearchParams(window.location.search), params = Object.fromEntries(CAMPAIGN.flatMap((k) => { const v = q.get(k); return v ? [[k, v.slice(0, 200)]] : []; }));
  if (Object.keys(params).length) { source = { params, landing: window.location.pathname, at: Date.now() }; save(sessionStorage, SRC, source); }
  else {
    source = read<Source>(sessionStorage, SRC);
    const kept = source ? null : read<Source>(localStorage, SRC);
    if (kept && Date.now() - kept.at < DAYS * 864e5) source = kept;
  }
}
/** Campaign of this visit, sent along with an enquiry to the form service so that a real lead can be traced to its advertisement. */
export const attribution = () => (source ? { ...source.params, landing: source.landing } : undefined);

/* ---------- consent ---------- */
export const consent = () => (typeof window === "undefined" ? null : read<Consent>(localStorage, OK));
export function agree(c: Consent) {
  const before = consent();
  save(localStorage, OK, c);
  if (!c.marketing) { try { localStorage.removeItem(SRC); } catch { /* nothing kept */ } }
  if (before && ((before.analytics && !c.analytics) || (before.marketing && !c.marketing))) { window.location.reload(); return; } // withdrawn: the tags leave with the page
  start();
}

/* ---------- loading ---------- */
const load = (src: string) => { const s = document.createElement("script"); s.async = true; s.src = src; document.head.appendChild(s); };
function gtag(..._: unknown[]) { (window.dataLayer ??= []).push(arguments); } // eslint-disable-line prefer-rest-params, @typescript-eslint/no-unused-vars
const on = { google: false, meta: false, clarity: false };

export function start() {
  const c = consent(); if (!measured || !c || !(c.analytics || c.marketing)) return;
  if (c.marketing && source) save(localStorage, SRC, source);
  const state = (v: boolean) => (v ? "granted" : "denied"), google = !on.google && (ids.gtm || (c.analytics && ids.ga4) || (c.marketing && ids.ads));
  const grant = { analytics_storage: state(c.analytics), ad_storage: state(c.marketing), ad_user_data: state(c.marketing), ad_personalization: state(c.marketing) };
  if (google) {
    on.google = true;
    gtag("consent", "default", grant);
    if (ids.gtm) { window.dataLayer!.push({ "gtm.start": Date.now(), event: "gtm.js", landing_url: landed }); load(`https://www.googletagmanager.com/gtm.js?id=${ids.gtm}`); }
    else {
      gtag("js", new Date());
      if (c.analytics && ids.ga4) gtag("config", ids.ga4, { send_page_view: false });
      if (c.marketing && ids.ads) gtag("config", ids.ads, { page_location: landed });
      load(`https://www.googletagmanager.com/gtag/js?id=${(c.analytics && ids.ga4) || ids.ads}`);
    }
  } else if (on.google) {
    gtag("consent", "update", grant);
    if (!ids.gtm && c.analytics && ids.ga4) gtag("config", ids.ga4, { send_page_view: false });
    if (!ids.gtm && c.marketing && ids.ads) gtag("config", ids.ads, { page_location: landed });
  }
  if (!ids.gtm && c.marketing && ids.meta && !on.meta) {
    on.meta = true;
    const f = ((...a: unknown[]) => { if (f.callMethod) f.callMethod(...a); else f.queue.push(a); }) as Fbq;
    Object.assign(f, { push: f, loaded: true, version: "2.0", queue: [], disablePushState: true });
    window.fbq = f; load("https://connect.facebook.net/en_US/fbevents.js");
    f("set", "autoConfig", false, ids.meta); f("init", ids.meta); // no automatic reading of buttons or forms
  }
  if (!ids.gtm && c.analytics && ids.clarity && !on.clarity) {
    on.clarity = true;
    const q: unknown[] = []; window.clarity = Object.assign((...a: unknown[]) => { q.push(a); }, { q });
    load(`https://www.clarity.ms/tag/${ids.clarity}`);
  }
  pageView(true);
}

/* ---------- events ---------- */
let seen = "", first = true;
export function pageView(again = false) {
  if (!live()) return;
  const url = first ? landed : window.location.href; if (!again && url === seen) return; seen = url; first = false;
  const p = { page_location: url, page_title: document.title, language: document.documentElement.lang };
  if (ids.gtm) window.dataLayer!.push({ event: "page_view", ...p });
  else { if (on.google && consent()?.analytics && ids.ga4) gtag("event", "page_view", { ...p, send_to: ids.ga4 }); window.fbq?.("track", "PageView"); }
}
const live = () => on.google || on.meta || on.clarity;
const META: Partial<Record<Event, string>> = { whatsapp_click: "Contact", phone_click: "Contact", email_click: "Contact", property_search: "Search", property_view: "ViewContent", enquiry_submitted: "Lead" };

export function track(event: Event, params: Params = {}) {
  if (!live()) return;
  const c = consent(), p: Params = { ...Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== "")), language: document.documentElement.lang };
  if (ids.gtm) { window.dataLayer!.push({ event, ...p }); return; }
  if (c?.analytics && ids.ga4) gtag("event", event, { ...p, send_to: ids.ga4 });
  if (c?.marketing) {
    const label = event === "enquiry_submitted" ? ids.lead : event === "whatsapp_click" || event === "phone_click" ? ids.contact : "";
    if (ids.ads && label) gtag("event", "conversion", { send_to: `${ids.ads}/${label}` });
    if (META[event]) window.fbq?.("track", META[event], p.tower ? { content_name: p.tower } : {});
  }
  if (c?.analytics) window.clarity?.("event", event);
}

/** Contact and language links anywhere on the site, reported from one place. */
export function listen() {
  const click = (e: MouseEvent) => {
    if (e.defaultPrevented) { const l = (e.target as Element).closest?.("a[data-lang]"); if (l) track("language_change", { to: l.getAttribute("lang") ?? "" }); return; }
    const a = (e.target as Element).closest?.("a"); if (!a) return;
    const at = { place: a.closest("[data-place]")?.getAttribute("data-place") ?? "page", tower: /\/towers\/([^/]+)/.exec(window.location.pathname)?.[1] };
    if (a.href.startsWith("https://wa.me/")) track("whatsapp_click", at);
    else if (a.protocol === "tel:") track("phone_click", { ...at, line: a.href.endsWith(site.phone.href.slice(-8)) ? "office" : "mobile" });
    else if (a.protocol === "mailto:") track("email_click", at);
  };
  document.addEventListener("click", click); return () => document.removeEventListener("click", click);
}
