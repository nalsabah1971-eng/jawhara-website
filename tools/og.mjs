#!/usr/bin/env node
/** Link-preview images (1200×630): the seven bays for the site, one tower on its sky for each tower page. */
import sharp from "sharp";
import { createServer } from "vite";
import { mkdir } from "node:fs/promises";
const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const { stages, cutOf } = await vite.ssrLoadModule("/src/data/stages.ts");
await vite.close();
await mkdir("public/og", { recursive: true });
const W = 1200, H = 630;
const sky = (id, [a, b], x, w) => `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><rect x="${x}" width="${w}" height="${H}" fill="url(#${id})"/>`;
/** The tower at height h, trimmed to the canvas area it is allowed. */
const tower = async (slug, h, maxH, maxW) => {
  const w = Math.round(h * cutOf(slug).ratio), cw = Math.min(w, maxW);
  return sharp(await sharp(`public/media/cutouts/${slug}-2300.webp`).resize(w, h).png().toBuffer()).extract({ left: w - cw, top: 0, width: cw, height: Math.min(h, maxH) }).toBuffer();
};
const slugs = Object.keys(stages), bay = W / slugs.length;
const layers = [];
for (const [i, slug] of slugs.entries()) {
  const w = bay * stages[slug].bay / 100, h = Math.min(540, w / cutOf(slug).ratio);
  const width = Math.round(h * cutOf(slug).ratio);
  const x = stages[slug].comp === "edge" ? (i + 1) * bay - width : i * bay + (bay - width) / 2;
  layers.push({ input: await tower(slug, Math.round(h), H, 999), left: Math.round(x), top: Math.round(H - h) });
}
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${slugs.map((s, i) => sky("g" + i, stages[s].sky, Math.floor(i * bay), Math.ceil(bay) + 1)).join("")}</svg>`)).composite(layers).jpeg({ quality: 84 }).toFile("public/og/home.jpg");
for (const slug of slugs) {
  const h = stages[slug].comp === "macro" ? 1150 : 860, vis = 575, w = Math.min(Math.round(h * cutOf(slug).ratio), 700);
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${sky("g", stages[slug].sky, 0, W)}</svg>`))
    .composite([{ input: await tower(slug, h, vis, 700), left: stages[slug].comp === "edge" ? W - w : Math.round((W - w) / 2), top: H - vis }]).jpeg({ quality: 84 }).toFile(`public/og/${slug}.jpg`);
}
console.log(`og: ${slugs.length + 1} images`);
