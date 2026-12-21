#!/usr/bin/env node
/**
 * After `vite build`:
 *  - writes one static HTML file per route (both languages) with the correct <title>, description,
 *    canonical, hreflang, Open Graph and a crawlable text summary inside #root
 *    (React replaces it on load), so search engines and link previews never depend on JavaScript;
 *  - writes sitemap.xml and robots.txt.
 * Route + copy data is read from the TypeScript sources through Vite's SSR loader — no duplication.
 */
import { createServer, loadEnv } from "vite";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const env = loadEnv("production", ROOT, "VITE_");
const ORIGIN = (env.VITE_SITE_URL || "").replace(/\/$/, "");   // full public URL, including any sub-path
const BASE = (process.env.VITE_BASE || "/").replace(/\/$/, ""); // sub-path the site is served from ("" at a domain root)
const NOINDEX = /^(1|true|yes)$/i.test(process.env.VITE_NOINDEX || env.VITE_NOINDEX || "");
if (!ORIGIN) console.warn("! VITE_SITE_URL is not set — canonical/sitemap URLs will be relative. Set it in .env before deploying.");

const vite = await createServer({ root: ROOT, server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const { properties } = await vite.ssrLoadModule("/src/data/properties.ts");
const { copy } = await vite.ssrLoadModule("/src/data/copy.ts");
const { site, districts } = await vite.ssrLoadModule("/src/data/site.ts");
const { cutOf } = await vite.ssrLoadModule("/src/data/stages.ts");
await vite.close();

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const withLang = (lang, p) => (lang === "ar" ? (p === "/" ? "/ar" : `/ar${p}`) : p);
/** The first tower(s) on screen are requested with the document. `sizes` must match components/Colonnade.tsx and TowerStage.tsx. */
const preload = (slug, sizes) => { const c = cutOf(slug); return `<link rel="preload" as="image" type="image/avif" imagesrcset="${c.heights.map((h) => `${BASE}/media/cutouts/${slug}-${h}.avif ${Math.round(h * c.ratio)}w`).join(", ")}" imagesizes="${sizes}" fetchpriority="high" />`; };
const template = await readFile(path.join(DIST, "index.html"), "utf8");

const routes = [];
for (const lang of ["en", "ar"]) {
  const t = copy[lang];
  const contact = `<p>${esc(site.name[lang])} · <a href="tel:+96522433335">+965 2243 3335</a> · <a href="tel:+96551905666">+965 5190 5666</a> · <a href="mailto:${site.email}">${site.email}</a> · ${esc(site.headquarters[lang])}</p>`;
  const towerList = `<ul>${properties.map((p) => `<li><a href="${BASE + withLang(lang, `/towers/${p.slug}`)}">${esc(p.name[lang])}</a> — ${esc(districts[p.district][lang])} — ${esc(p.propertyType[lang])}</li>`).join("")}</ul>`;
  const nav = `<nav><a href="${BASE + withLang(lang, "/")}">${esc(site.shortName[lang])}</a> <a href="${BASE + withLang(lang, "/portfolio")}">${esc(t.nav.portfolio)}</a> <a href="${BASE + withLang(lang, "/leasing")}">${esc(t.nav.leasing)}</a> <a href="${BASE + withLang(lang, "/about")}">${esc(t.nav.about)}</a> <a href="${BASE + withLang(lang, "/contact")}">${esc(t.nav.contact)}</a></nav>`;
  const page = (p, seo, body, image = "/og/home.jpg") => routes.push({ lang, path: p, seo, image, body: `${nav}<main>${body}</main><footer>${contact}</footer>` });
  page("/", t.seo.home, `<h1>${esc(`${t.home.h1a} ${t.home.h1b}`)}</h1><p>${esc(t.home.lede)}</p><p>${esc(t.home.intro)}</p>${towerList}<h2>${esc(t.home.whyTitle)}</h2><ul>${t.why.map(([a, b]) => `<li>${esc(a)}: ${esc(b)}</li>`).join("")}</ul>`);
  page("/portfolio", t.seo.portfolio, `<h1>${esc(t.portfolio.title)}</h1><p>${esc(t.portfolio.lede)}</p>${towerList}`);
  page("/leasing", t.seo.leasing, `<h1>${esc(t.leasing.title)}</h1><p>${esc(t.leasing.lede)}</p>${towerList}`);
  page("/about", t.seo.about, `<h1>${esc(t.about.h1)}</h1><p>${esc(t.about.lede)}</p>${t.about.chapters.map(([, h, b]) => `<h2>${esc(h)}</h2><p>${esc(b)}</p>`).join("")}`);
  page("/contact", t.seo.contact, `<h1>${esc(t.contact.h1)}</h1><p>${esc(t.contact.lede)}</p>`);
  for (const p of properties) {
    page(`/towers/${p.slug}`, p.seo[lang],
      `<h1>${esc(p.name[lang])}</h1><p>${esc(p.tagline[lang])}</p><p>${esc(p.address[lang])}</p><p>${esc(p.propertyType[lang])}</p>${p.description[lang].map((d) => `<p>${esc(d)}</p>`).join("")}<ul>${p.amenities[lang].map((a) => `<li>${esc(a)}</li>`).join("")}</ul>`,
      `/og/${p.slug}.jpg`);
  }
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
    ...(r.path === "/" ? properties.slice(0, 3).map((p) => preload(p.slug, "(min-width: 900px) 14vw, 26vw")) : r.path.startsWith("/towers/") ? [preload(r.path.slice(8), "(min-width: 900px) 45vw, 80vw")] : []),
    NOINDEX ? `<meta name="robots" content="noindex, nofollow" />` : "",
  ].filter(Boolean).join("\n    ");
  const html = template
    .replace(/<html lang="en" dir="ltr">/, `<html lang="${r.lang}" dir="${r.lang === "ar" ? "rtl" : "ltr"}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(r.seo.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(r.seo.description)}" />`)
    .replace("<!--seo-->", head)
    .replace("<!--prerender-->", `<div class="sr-only">${r.body}</div>`);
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
