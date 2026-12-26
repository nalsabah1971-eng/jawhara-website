#!/usr/bin/env node
/** Link-preview images (1200×630): the seven windows for the company, one tower and its name for each tower. Needs Playwright with Chromium. */
import { createServer } from "vite";
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
const { chromium } = createRequire("/")("playwright");
const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const [{ riwaq }, { stages }] = await Promise.all(["/src/data/riwaq.ts", "/src/data/stages.ts"].map((p) => vite.ssrLoadModule(p)));
const uri = async (f, t) => `data:${t};base64,${(await readFile(f)).toString("base64")}`;
const [serif, mark] = await Promise.all([uri("src/fonts/newsreader-display.woff2", "font/woff2"), uri("public/brand/mark.png", "image/png")]);
const pic = (id) => uri([`public/media/${id}-silver-1200.webp`, `public/media/${id}-1200.webp`].find(existsSync), "image/webp");
const css = `@font-face{font-family:S;src:url(${serif});font-weight:200 400}*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#e7dfd2;color:#141412;font:300 44px/1 S;letter-spacing:-.02em;overflow:hidden}.w{background-size:cover;background-position-y:0}`;
await mkdir("public/og", { recursive: true });
const browser = await chromium.launch();
const shoot = async (name, body) => { const p = await browser.newPage({ viewport: { width: 1200, height: 630 } }); await p.setContent(`<style>${css}</style>${body}`); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `public/og/${name}.jpg`, type: "jpeg", quality: 86 }); await p.close(); };
const bays = await Promise.all(riwaq.map(async (r) => `<div class="w" style="flex:1;background-image:url(${await pic(`riwaq/${r.slug}`)});background-position-x:${r.axis * 100}%"></div>`));
await Promise.all([
  shoot("home", `<div style="display:flex;gap:9px;height:470px">${bays.join("")}</div><div style="display:flex;align-items:center;gap:24px;height:160px;padding:0 48px"><img src="${mark}" height="92"><div><div style="font-size:48px">Offices and retail for rent in Kuwait City</div><div style="font-size:30px;margin-top:14px">Jawhara Al-Shuwaikh. Seven towers in Al-Qibla and Sharq</div></div></div>`),
  ...riwaq.map(async (r) => shoot(r.slug, `<div style="display:flex;height:630px"><div style="width:660px;padding:52px 56px;display:flex;flex-direction:column;justify-content:space-between"><div style="display:flex;align-items:center;gap:20px;font-size:32px"><img src="${mark}" height="76">Jawhara Al-Shuwaikh</div><div style="font-size:108px;white-space:nowrap">${stages[r.slug].name.en}</div></div><div class="w" style="flex:1;background-image:url(${await pic(r.wide?.id ?? `riwaq/${r.slug}`)});background-position-x:${(r.wide?.axis ?? r.axis) * 100}%"></div></div>`)),
]);
await browser.close(); await vite.close(); console.log("og: 8 images");
