/**
 * Measurement for advertising. Nothing here runs, loads or stores a cookie unless an ID is configured (.env.example) AND the visitor
 * either arrived from one of our Google ads or has agreed under "Cookie settings". A refusal there always wins. The Privacy page says so.
 * No name, telephone number or message is ever passed to it.
 *
 * A click is a click, not a lead:
 *   whatsapp_click    {intent, source, tower, language}   once per press: WhatsApp was opened with a written message.
 *                     Nobody here knows whether it was sent, or whether a viewing followed. The message and the address of the link are never passed on.
 * A lead is a message that has arrived in the company's WhatsApp. This site cannot see that, so it never reports one.
 *   property_search, property_view, property_select, language_change
 *   model_open, floor_select, suite_select     used the 3D model (v2)
 */
const env = import.meta.env as Record<string, string | undefined>;
const ids = { gtm: env.VITE_GTM_ID, ga4: env.VITE_GA4_ID, ads: env.VITE_GADS_ID, contact: env.VITE_GADS_LABEL_CONTACT, meta: env.VITE_META_PIXEL_ID, clarity: env.VITE_CLARITY_ID };
export const measured = !!(ids.gtm || ids.ga4 || ids.ads || ids.meta || ids.clarity);

export type Event = "whatsapp_click" | "property_search" | "property_view" | "tower_view" | "tower_open" | "brochure_download" | "property_select" | "language_change" | "model_open" | "floor_select" | "suite_select";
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
/* ---------- consent ---------- */
export const consent = () => (typeof window === "undefined" ? null : read<Consent>(localStorage, OK));
/** What applies now: the visitor's own choice, or, before any, the result of our ad for a visitor who came from it, and nothing for anyone else. */
const AD = ["gclid", "gbraid", "wbraid"];
export const allowed = (): Consent | null => consent() ?? (source && AD.some((k) => source!.params[k]) ? { analytics: false, marketing: true } : null);
export function agree(c: Consent) {
  const before = allowed();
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
  const c = allowed(); if (!measured || !c || !(c.analytics || c.marketing)) return;
  if (c.marketing && source) save(localStorage, SRC, source);
  const state = (v: boolean) => (v ? "granted" : "denied"), google = !on.google && (ids.gtm || (c.analytics && ids.ga4) || (c.marketing && ids.ads));
  const grant = { analytics_storage: state(c.analytics), ad_storage: state(c.marketing), ad_user_data: state(c.marketing), ad_personalization: "denied" }; // results only, never a list of people to follow with ads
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
  else { if (on.google && allowed()?.analytics && ids.ga4) gtag("event", "page_view", { ...p, send_to: ids.ga4 }); window.fbq?.("track", "PageView"); }
}
const live = () => on.google || on.meta || on.clarity;
const META: Partial<Record<Event, string>> = { whatsapp_click: "Contact", property_search: "Search", property_view: "ViewContent" };

export function track(event: Event, params: Params = {}) {
  if (!live()) return;
  const c = allowed(), p: Params = { ...Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== "")), language: document.documentElement.lang };
  const label = event === "whatsapp_click" ? ids.contact : "", convert = () => { if (c?.marketing && ids.ads && label) gtag("event", "conversion", { send_to: `${ids.ads}/${label}` }); };
  if (ids.gtm) { window.dataLayer!.push({ event, ...p }); convert(); return; } // the container already holds the Google Ads account
  if (c?.analytics && ids.ga4) gtag("event", event, { ...p, send_to: ids.ga4 });
  if (c?.marketing) {
    convert();
    if (META[event]) window.fbq?.("track", META[event], p.tower ? { content_name: p.tower } : {});
  }
  if (c?.analytics) window.clarity?.("event", event);
}

/** Contact and language links anywhere on the site, reported from one place. */
export function listen() {
  const click = (e: MouseEvent) => {
    if (e.defaultPrevented) { const l = (e.target as Element).closest?.("a[data-lang]"); if (l) track("language_change", { to: l.getAttribute("lang") ?? "" }); return; }
    const a = (e.target as Element).closest?.("a"); if (!a) return;
    if (a.href.startsWith("https://wa.me/")) track("whatsapp_click", { source: a.closest("[data-place]")?.getAttribute("data-place") ?? "page", intent: a.dataset.intent ?? "ask", tower: a.dataset.tower });
  };
  document.addEventListener("click", click); return () => document.removeEventListener("click", click);
}
