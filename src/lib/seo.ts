import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { site } from "../data/site";
import { plain } from "./text";
import { langOf, stripLang, withLang } from "./i18n";

function setMeta(selector: string, create: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) { el = create(); document.head.appendChild(el); }
  el.setAttribute(attr, value);
}
const meta = (key: "name" | "property", id: string, content: string) =>
  setMeta(`meta[${key}="${id}"]`, () => { const m = document.createElement("meta"); m.setAttribute(key, id); return m; }, "content", content);
const link = (rel: string, href: string, hreflang?: string) =>
  setMeta(`link[rel="${rel}"]${hreflang ? `[hreflang="${hreflang}"]` : ""}`, () => { const l = document.createElement("link"); l.rel = rel; if (hreflang) l.hreflang = hreflang; return l; }, "href", href);

/** While a page is rendered to HTML (tools/postbuild.mjs) its <head> is collected here. */
export const head: { current: { title: string; description: string; image?: string; json: string } | null } = { current: null };

export interface Seo { title: string; description: string; image?: string; jsonLd?: object }

/** Per-route <head>: title, description, canonical, hreflang, Open Graph, JSON-LD. Written into the HTML at build time by tools/postbuild.mjs. */
export function useSeo({ title, description, image, jsonLd }: Seo) {
  const { pathname } = useLocation();
  const json = plain(JSON.stringify(jsonLd ?? {"@context":"https://schema.org","@type":"WebPage",name:title,description,inLanguage:langOf(pathname),url:site.url+withLang(langOf(pathname),stripLang(pathname))}));
  title = plain(title); description = plain(description);
  if (typeof window === "undefined") head.current = { title, description, image, json };
  useEffect(() => {
    const lang = langOf(pathname);
    const bare = stripLang(pathname);
    const origin = site.url || window.location.origin + import.meta.env.BASE_URL.replace(/\/$/, "");
    const host = site.url ? new URL(site.url).origin : window.location.origin;
    const abs = (p: string) => origin + p;
    document.title = title;
    meta("name", "description", description);
    link("canonical", abs(withLang(lang, bare)));
    link("alternate", abs(withLang("en", bare)), "en");
    link("alternate", abs(withLang("ar", bare)), "ar");
    link("alternate", abs(withLang("en", bare)), "x-default");
    meta("property", "og:title", title);
    meta("property", "og:description", description);
    meta("property", "og:url", abs(withLang(lang, bare)));
    meta("property", "og:locale", lang === "ar" ? "ar_KW" : "en_GB");
    if (image) meta("property", "og:image", host + image);
    let script = document.getElementById("jsonld-page");
    if (json) {
      if (!script) { script = document.createElement("script"); script.id = "jsonld-page"; (script as HTMLScriptElement).type = "application/ld+json"; document.head.appendChild(script); }
      script.textContent = json;
    } else script?.remove();
  }, [pathname, title, description, image, json]);
}
