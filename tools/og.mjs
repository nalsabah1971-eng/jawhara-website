#!/usr/bin/env node
/** Link-preview images (1200×630): the black-and-white print of each tower with the company's feather. Run after tools/silver.py. */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
await mkdir("public/og", { recursive: true });
const W = 1200, H = 630;
// photograph, and how far down the crop starts (0 top … 1 bottom)
const PICS = {
  home: ["al-jawhara-tower/photo-avenue", 0.02], "al-jawhara-tower": ["al-jawhara-tower/photo-avenue", 0.02], "shaikha-tower": ["shaikha-tower/photo-crowns", 0.45], "downtown-tower": ["downtown-tower/photo-gulf", 0.27],
  "pearl-tower-1": ["pearl-towers/photo-avenue", 0.12], "pearl-tower-2": ["pearl-towers/photo-dusk", 0.05], "silk-tower": ["silk-tower/photo-curves", 0.4], "salwa-tower": ["salwa-tower/ig-aerial-signage", 0.3],
};
const mark = await sharp("public/brand/mark.png").resize({ height: 96 }).png().toBuffer();
const shade = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><linearGradient id="g" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#0c0c0a" stop-opacity=".7"/><stop offset=".45" stop-color="#0c0c0a" stop-opacity="0"/></linearGradient><rect width="${W}" height="${H}" fill="url(#g)"/></svg>`);
for (const [name, [id, at]] of Object.entries(PICS)) {
  const im = sharp(`media/silver/${id}.png`), { width, height } = await im.metadata(), h = Math.round((width * H) / W);
  await sharp(await im.extract({ left: 0, top: Math.round((height - h) * at), width, height: h }).resize(W, H).toBuffer()).composite([{ input: shade }, { input: mark, left: 56, top: H - 96 - 48 }]).jpeg({ quality: 84 }).toFile(`public/og/${name}.jpg`);
}
console.log(`og: ${Object.keys(PICS).length} images`);
