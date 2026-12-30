#!/usr/bin/env node
/**
 * After `vite build`:
 *  - writes one static HTML file per route (both languages) with the correct <title>, description,
 *    canonical, hreflang and Open Graph tags, and the finished page inside #root (React takes it over on load);
 *  - writes sitemap.xml and robots.txt.
 * Titles, descriptions and structured data are the ones each page declares itself (src/lib/seo.ts); routes come from the same TypeScript sources as the app: no duplication.
 */
import { build, loadEnv } from "vite";
import { readFile, readdir, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const env = loadEnv("production", ROOT, "VITE_");
const ORIGIN = (env.VITE_SITE_URL || "").replace(/\/$/, "");   // full public URL, including any sub-path
const BASE = (process.env.VITE_BASE || "/").replace(/\/$/, ""); // sub-path the site is served from ("" at a domain root)
const NOINDEX = /^(1|true|yes)$/i.test(process.env.VITE_NOINDEX || env.VITE_NOINDEX || "");
if (!ORIGIN) console.warn("! VITE_SITE_URL is not set — canonical/sitemap URLs will be relative. Set it in .env before deploying.");

// The app itself, rendered to HTML: search engines, link previews and slow phones all get the finished page.
await build({ root: ROOT, logLevel: "error", build: { ssr: "src/entry-server.tsx", outDir: "node_modules/.ssr", emptyOutDir: true, copyPublicDir: false } });
const { render, properties, landings } = await import(pathToFileURL(path.join(ROOT, "node_modules/.ssr/entry-server.js")).href);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const withLang = (lang, p) => (lang === "ar" ? "/ar" : "") + p.replace(/\/?$/, "/"); // as in src/lib/i18n.tsx
const built = await readdir(path.join(DIST, "assets"));
const font = (name) => `<link rel="preload" as="font" type="font/woff2" href="${BASE}/assets/${built.find((f) => f.startsWith(name) && f.endsWith(".woff2"))}" crossorigin />`;
const template = await readFile(path.join(DIST, "index.html"), "utf8");

const paths = ["/", "/portfolio", "/leasing", "/about", "/contact", "/privacy", ...properties.map((p) => `/towers/${p.slug}`), ...landings.map((l) => `/${l.slug}`)];
const routes = ["en", "ar"].flatMap((lang) => paths.map((path) => ({ lang, path })));
const HOST = ORIGIN ? new URL(ORIGIN).origin : ""; // image addresses from the app already carry the sub-path

/** The first photograph of the page, asked for before the browser has read as far as the picture itself. */
function firstPicture(body) {
  const pic = /<picture[^>]*>(?:(?!<\/picture>)[\s\S])*?fetchPriority="high"[\s\S]*?<\/picture>/.exec(body)?.[0] ?? "";
  return [...pic.matchAll(/<source[^>]*type="image\/avif"[^>]*>/g)].map(([tag]) => {
    const get = (k) => new RegExp(`${k}="([^"]*)"`, "i").exec(tag)?.[1], tall = get("media");
    return `<link rel="preload" as="image" type="image/avif" imagesrcset="${get("srcSet")}" imagesizes="${get("sizes")}" media="${tall ?? "(min-width: 900px)"}" fetchpriority="high" />`;
  });
}

const U = ORIGIN || BASE; // relative fallback still honours the sub-path
const shown = new Map(); // address → the photographs on that page, for the sitemap
for (const r of routes) {
  const url = U + withLang(r.lang, r.path);
  // GitHub Pages answers with a trailing slash, so the page is rendered for that address.
  const { html: body, head: seo } = await render(BASE + withLang(r.lang, r.path), BASE);
  shown.set(url, [...new Set([...body.matchAll(/<img[^>]* src="([^"]+\.(?:webp|jpe?g))"/g)].map((m) => HOST + m[1]))].slice(0, 20));
  const head = [
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" hreflang="en" href="${U + withLang("en", r.path)}" />`,
    `<link rel="alternate" hreflang="ar" href="${U + withLang("ar", r.path)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${U + withLang("en", r.path)}" />`,
    `<meta property="og:title" content="${esc(seo.title)}" />`,
    `<meta property="og:description" content="${esc(seo.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="${r.lang === "ar" ? "ar_KW" : "en_GB"}" />`,
    `<meta property="og:image" content="${HOST + seo.image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    ...(r.lang === "ar" ? [font("ibm-plex-sans-arabic-arabic-300"), font("ibm-plex-sans-arabic-arabic-400"), font("markazi-arabic")] : [font("newsreader-display"), font("hanken-grotesk")]),
    ...firstPicture(body),
    seo.json ? `<script type="application/ld+json" id="jsonld-page">${seo.json.replace(/</g, "\\u003c")}</script>` : "",
    `<meta name="robots" content="${NOINDEX ? "noindex, nofollow" : "max-image-preview:large"}" />`,
  ].filter(Boolean).join("\n    ");
  const html = template
    .replace(/<html lang="en" dir="ltr">/, `<html lang="${r.lang}" dir="${r.lang === "ar" ? "rtl" : "ltr"}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(seo.title)}</title>`)
    // The page is complete without its script, so the first picture and the words go first and the script starts right after they are painted.
    // A tab opened in the background paints nothing: there the short timer starts it.
    .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, (_, src) => `<link rel="modulepreload" crossorigin fetchpriority="low" href="${src}" />\n    <script type="module">let on=0;const go=()=>{if(!on){on=1;import("${src}")}};requestAnimationFrame(()=>setTimeout(go));setTimeout(go,400)</script>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(seo.description)}" />`)
    .replace("<!--seo-->", () => head)
    .replace("<!--prerender-->", () => body);
  const file = path.join(DIST, withLang(r.lang, r.path).slice(1), "index.html");
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
}
await writeFile(path.join(DIST, "404.html"), template.replace("<!--seo-->", `<meta name="robots" content="noindex" />`).replace("<!--prerender-->", ""));

const today = new Date().toISOString().slice(0, 10);
const en = routes.filter((r) => r.lang === "en");
await writeFile(path.join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
  en.flatMap((r) => ["en", "ar"].map((lang) =>
    `  <url><loc>${ORIGIN + withLang(lang, r.path)}</loc><lastmod>${today}</lastmod>` +
    `<xhtml:link rel="alternate" hreflang="en" href="${ORIGIN + withLang("en", r.path)}"/><xhtml:link rel="alternate" hreflang="ar" href="${ORIGIN + withLang("ar", r.path)}"/>` +
    (shown.get(U + withLang(lang, r.path)) ?? []).map((i) => `<image:image><image:loc>${i}</image:loc></image:image>`).join("") + `</url>`)).join("\n") +
  `\n</urlset>\n`);
await writeFile(path.join(DIST, "robots.txt"), NOINDEX ? `User-agent: *\nDisallow: /\n` : `User-agent: *\nAllow: /\n${ORIGIN ? `Sitemap: ${ORIGIN}/sitemap.xml\n` : ""}`);
console.log(`postbuild: ${routes.length} static route documents, sitemap.xml, robots.txt`);
