#!/usr/bin/env node
/**
 * A brochure for every tower in both languages → public/brochures/<slug>-<lang>.pdf (two A4 pages, ready to print).
 * Everything in it comes from src/data; what the company has not stated is said to be on request. Run it again after changing the data or the photographs.
 *   npm run brochures        needs a Chromium for Playwright: tools/browser.mjs
 */
import { createServer } from "vite";
import { existsSync } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";
import { browser as launch } from "./browser.mjs";

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const load = (p) => vite.ssrLoadModule(p);
const [{ properties }, { stages }, { site, spaceTypeLabels }, { copy }, { nearby }, { riwaq }, { compose, waLink }] = await Promise.all(["/src/data/properties.ts", "/src/data/stages.ts", "/src/data/site.ts", "/src/data/copy.ts", "/src/lib/nearby.ts", "/src/data/riwaq.ts", "/src/lib/wa.ts"].map(load));
const uri = async (f, type) => `data:${type};base64,${(await readFile(f)).toString("base64")}`;
const pic = async (id, w = 1500) => { const s = await sharp([`public/media/${id}-silver-1200.webp`, `public/media/${id}-1200.webp`, `public/media/${id}-silver-800.webp`, `public/media/${id}-800.webp`, `public/media/${id}-silver-480.webp`, `public/media/${id}-480.webp`].find(existsSync)).resize({ width: w, withoutEnlargement: true }).jpeg({ quality: 84 }).toBuffer(); return `data:image/jpeg;base64,${s.toString("base64")}`; };
const [serif, sans, ar3, ar4, ar5, mark] = await Promise.all([uri("src/fonts/newsreader-display.woff2", "font/woff2"), uri("node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2", "font/woff2"),
  ...[300, 400, 500].map((w) => uri(`node_modules/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-${w}-normal.woff2`, "font/woff2")), uri("public/brand/mark.png", "image/png")]);
const css = `@font-face{font-family:S;src:url(${serif});font-weight:200 400}@font-face{font-family:H;src:url(${sans});font-weight:100 900}${[[300, ar3], [400, ar4], [500, ar5]].map(([w, f]) => `@font-face{font-family:A;src:url(${f});font-weight:${w}}`).join("")}
@page{size:210mm 297mm;margin:0}*{box-sizing:border-box;margin:0;padding:0}body{font:10pt/1.5 H,A;color:#141412;-webkit-print-color-adjust:exact}[dir=rtl] body{font-family:A,H;line-height:1.8}
.p{width:210mm;height:297mm;background:#e7dfd2;position:relative;overflow:hidden;break-after:page}.d{font-family:S,A;font-weight:300;letter-spacing:-.025em;line-height:1.05}[dir=rtl] .d{font-family:A;letter-spacing:0;line-height:1.4}
.top{height:24mm;padding:0 14mm;display:flex;align-items:center;gap:3.5mm}.top img{height:12.5mm}.top b{font-weight:300;font-size:15pt;display:block;line-height:1.2}.top small{font-size:8pt;display:block}
.hero{height:222mm;margin:0 14mm;background-size:cover}.name{padding:9mm 14mm 0;display:flex;justify-content:space-between;align-items:flex-end;gap:10mm}.name h1{font-size:54pt;white-space:nowrap}[dir=rtl] .name h1{font-size:44pt}.name p{max-width:72mm;font-size:11pt;line-height:1.45}[dir=rtl] .name p{line-height:1.7}.name i{font-style:normal;color:#57524a;display:block;font-size:9.5pt}
.two{padding:14mm 14mm 6mm;display:grid;grid-template-columns:1fr;gap:8mm}.lead{font-size:19pt;line-height:1.24;max-width:168mm}[dir=rtl] .lead{font-size:15.5pt;line-height:1.7}.pics{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}.pics i{display:block;height:44mm;background-size:cover;background-position:50% 50%;margin-bottom:2.5mm}.pics h3{font-size:13pt;margin-bottom:1mm}.pics p{font-size:8.6pt;line-height:1.45}[dir=rtl] .pics p{line-height:1.7}
dl.s>div{display:grid;grid-template-columns:44mm 1fr;padding:2.3mm 0;border-top:.25mm solid rgb(20 20 18/.25)}dt{color:#57524a}.cols{display:grid;gap:8mm}.near{display:grid;grid-template-columns:1fr 1fr;column-gap:12mm}.near div{display:flex;justify-content:space-between;padding:2.3mm 0;border-top:.25mm solid rgb(20 20 18/.25)}h2{font-size:10pt;font-weight:500;margin-bottom:2.5mm}
.foot{text-decoration:none;position:absolute;inset:auto 0 0;background:#d1c3ab;color:#141412;padding:8mm 14mm;display:flex;justify-content:space-between;align-items:flex-end;gap:10mm}.foot .d{font-size:24pt;white-space:nowrap}[dir=rtl] .foot .d{font-family:S}.foot p{font-size:9pt;line-height:1.55}bdi{unicode-bidi:isolate;direction:ltr}`;
await mkdir("public/brochures", { recursive: true });
const browser = await launch();
const jobs = properties.flatMap((p) => ["en", "ar"].map((lang) => ({ p, lang })));
const make = async ({ p, lang }) => {
  const x = (v) => v[lang], t = copy[lang], w = t.tower, sep = lang === "ar" ? "، " : ", ", s = stages[p.slug], b = riwaq.find((r) => r.slug === p.slug), wide = b.wide?.id ?? `riwaq/${p.slug}`;
  const num = (n) => n.toLocaleString(lang === "ar" ? "ar-KW-u-nu-arab" : "en", { maximumFractionDigits: 1 }), dist = (m) => `${w.about} ${m >= 1000 ? `${num(m / 1000)} ${w.km}` : `${num(m)} ${w.metres}`}`;
  const feats = s.features;
  const rows = [[w.location, [x(p.address), ...x(p.spec.location)]], [w.spaces, p.spaceTypes.map((k) => x(spaceTypeLabels[k]))], [w.building, x(p.spec.building)], [w.services, x(p.spec.services)], [w.terms, [w.onRequest]]];
  const head = `<div class="top"><img src="${mark}"><div><b class="d">${lang === "ar" ? "جوهرة الشويخ" : "Jawhara Al-Shuwaikh"}</b><small>${t.nav.brand}</small></div></div>`;
  const html = `<!doctype html><html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}"><meta charset="utf-8"><title>${x(p.name)}</title><style>${css}</style><body>
  <section class="p">${head}<div class="hero" style="background-image:url(${await pic(wide)});background-position:${Math.round((b.wide?.axis ?? b.axis) * 100)}% 0"></div><div class="name"><h1 class="d">${x(s.name)}</h1><p>${x(p.tagline)}<i>${x(p.address)}</i></p></div></section>
  <section class="p"><div class="two"><p class="lead d">${x(p.lead)}</p><div class="pics">${(await Promise.all(feats.map((f) => pic(f.id, 800)))).map((u, i) => `<div><i style="background-image:url(${u})"></i><h3 class="d">${x(feats[i].title)}</h3><p>${x(feats[i].body)}</p></div>`).join("")}</div>
  <div class="cols"><div><h2>${w.spec}</h2><dl class="s">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v.join(sep)}</dd></div>`).join("")}</dl></div><div><h2>${w.nearby}</h2><dl class="near">${nearby(p.slug, 4).map((l) => `<div><dt>${x(l.name)}</dt><dd>${dist(l.m)}</dd></div>`).join("")}</dl></div></div></div>
  <a class="foot" href="${waLink(compose(lang, { towers: [p.slug] }))}"><div><p>${w.wa}</p><p class="d"><bdi>${site.whatsapp.display}</bdi></p></div><p>${x(site.headquarters)}</p></a></section></body></html>`;
  const page = await browser.newPage(); await page.setContent(html, { waitUntil: "load" }); await page.evaluate(() => document.fonts.ready);
  const spill = await page.evaluate(() => { const [a, b] = [document.querySelector(".two"), document.querySelector(".foot")].map((e) => e.getBoundingClientRect()); return Math.round(a.bottom - b.top); });
  if (spill > 0) console.warn(p.slug, lang, "page 2 is too long by", spill, "px");
  await page.pdf({ path: `public/brochures/${p.slug}-${lang}.pdf`, printBackground: true, preferCSSPageSize: true }); await page.close();
};
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await make(jobs.shift()); }));
await browser.close(); await vite.close(); console.log("brochures: 14");
