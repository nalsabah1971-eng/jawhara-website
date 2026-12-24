#!/usr/bin/env node
/** Link-preview images (1200×630): architectural portraits for the company and each property. Needs Playwright with Chromium. */
import { createServer } from "vite";
import {chromium} from "playwright-core";
import { mkdir, readFile } from "node:fs/promises";

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const [{ riwaq }, { stages }] = await Promise.all(["/src/data/riwaq.ts", "/src/data/stages.ts"].map((p) => vite.ssrLoadModule(p)));
const uri = async (f, t) => `data:${t};base64,${(await readFile(f)).toString("base64")}`;
const [serif, mark] = await Promise.all([uri("src/fonts/newsreader-display.woff2", "font/woff2"), uri("public/brand/mark.png", "image/png")]);
const pic = (id) => uri(`public/media/${id}-1200.webp`, "image/webp");
const css = `@font-face{font-family:S;src:url(${serif});font-weight:200 400}*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#102539;color:#f8f8f5;font:300 45px/1.04 S;letter-spacing:-.02em;overflow:hidden;position:relative}section{position:absolute;inset:63px 0 72px 70px;display:flex;flex-direction:column;justify-content:space-between}header{display:flex;gap:19px;align-items:center;font-size:40px}b{font-size:107px;font-weight:300}p{font:400 22px/1.6 sans-serif;letter-spacing:.09em;margin-top:25px;text-transform:uppercase}.portrait{position:absolute;right:0;top:0;bottom:0;width:68%;background-size:cover;background-position:center top;mask-image:linear-gradient(to right,transparent,#000 60%)}`;
await mkdir("public/og", {recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
for(const r of [null,...riwaq]){
  const page=await browser.newPage({viewport:{width:1200,height:630}});
  const id=r?.slug??"home";
  const photo=await pic("riwaq/"+(r?.slug??"al-jawhara-tower"));
  await page.setContent(`<meta charset="utf-8"><style>${css}</style><div class="portrait" style="background-image:url(${photo})"></div><section><header><img src="${mark}" height="78">${r?"Jawhara Al-Shuwaikh":"International Real Estate"}</header><div><b>${r?stages[r.slug].name.en.replace(/Pearl (1|2)/,"Pearl<br>Tower $1")+(r.slug.startsWith("pearl")?"":"<br>Tower"):"Jawhara<br>Al-Shuwaikh"}</b><p>Kuwait City</p></div></section>`);
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:`public/og/${id}.jpg`,quality:87});await page.close();
}
await browser.close();await vite.close();console.log("og: 8 images");
