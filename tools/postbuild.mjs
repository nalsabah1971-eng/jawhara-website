#!/usr/bin/env node
/**
 * After `vite build`:
 *  - writes one static HTML file per route (both languages) with the correct <title>, description,
 *    canonical, hreflang and Open Graph tags, and the finished page inside #root (React takes it over on load);
 *  - writes sitemap.xml and robots.txt.
 * Route + copy data comes from the same TypeScript sources as the app: no duplication.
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
const { render, copy, properties, site } = await import(pathToFileURL(path.join(ROOT, "node_modules/.ssr/entry-server.js")).href);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const withLang = (lang, p) => (lang === "ar" ? (p === "/" ? "/ar" : `/ar${p}`) : p);
const built = await readdir(path.join(DIST, "assets"));
const font = (name) => `<link rel="preload" as="font" type="font/woff2" href="${BASE}/assets/${built.find((f) => f.startsWith(name) && f.endsWith(".woff2"))}" crossorigin />`;
const template = await readFile(path.join(DIST, "index.html"), "utf8");

const routes = [];
for (const lang of ["en", "ar"]) {
  const t = copy[lang];
  const page = (p, seo, image = "/og/home.jpg") => routes.push({ lang, path: p, seo, image });
  page("/", t.seo.home); page("/portfolio", t.seo.portfolio); page("/leasing", t.seo.leasing); page("/about", t.seo.about); page("/contact", t.seo.contact, "/og/al-jawhara-tower.jpg");
  for (const p of properties) page(`/towers/${p.slug}`, p.seo[lang], `/og/${p.slug}.jpg`);
}

const U = ORIGIN || BASE; // relative fallback still honours the sub-path
for (const r of routes) {
  const url = U + withLang(r.lang, r.path);
  const head = [
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" hreflang="en" href="${U + withLang("en", r.path)}" />`,
    `<link rel="alternate" hreflang="ar" href="${U + withLang("ar", r.path)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${U + withLang("en", r.path)}" />`,
    `<meta property="og:title" content="${esc(r.seo.title)}" />`,
    `<meta property="og:description" content="${esc(r.seo.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="${r.lang === "ar" ? "ar_KW" : "en_GB"}" />`,
    `<meta property="og:image" content="${U + r.image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    ...(r.lang === "ar" ? [font("ibm-plex-sans-arabic-arabic-300"), font("ibm-plex-sans-arabic-arabic-400")] : [font("newsreader-display"), font("hanken-grotesk")]),
    NOINDEX ? `<meta name="robots" content="noindex, nofollow" />` : "",
  ].filter(Boolean).join("\n    ");
  // GitHub Pages answers with a trailing slash, so the page is rendered for that address.
  const body = await render((BASE + withLang(r.lang, r.path)).replace(/\/?$/, "/"), BASE);
  const html = template
    .replace(/<html lang="en" dir="ltr">/, `<html lang="${r.lang}" dir="${r.lang === "ar" ? "rtl" : "ltr"}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(r.seo.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(r.seo.description)}" />`)
    .replace("<!--seo-->", () => head)
    .replace("<!--prerender-->", () => body);
  const file = path.join(DIST, withLang(r.lang, r.path) === "/" ? "index.html" : withLang(r.lang, r.path).slice(1) + "/index.html");
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
}
await writeFile(path.join(DIST, "404.html"), template.replace("<!--seo-->", `<meta name="robots" content="noindex" />`).replace("<!--prerender-->", ""));

const today = new Date().toISOString().slice(0, 10);
const en = routes.filter((r) => r.lang === "en");
await writeFile(path.join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
  en.flatMap((r) => ["en", "ar"].map((lang) =>
    `  <url><loc>${ORIGIN + withLang(lang, r.path)}</loc><lastmod>${today}</lastmod>` +
    `<xhtml:link rel="alternate" hreflang="en" href="${ORIGIN + withLang("en", r.path)}"/><xhtml:link rel="alternate" hreflang="ar" href="${ORIGIN + withLang("ar", r.path)}"/></url>`)).join("\n") +
  `\n</urlset>\n`);
await writeFile(path.join(DIST, "robots.txt"), NOINDEX ? `User-agent: *\nDisallow: /\n` : `User-agent: *\nAllow: /\n${ORIGIN ? `Sitemap: ${ORIGIN}/sitemap.xml\n` : ""}`);
console.log(`postbuild: ${routes.length} static route documents, sitemap.xml, robots.txt`);
