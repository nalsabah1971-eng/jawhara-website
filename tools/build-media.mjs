#!/usr/bin/env node
/**
 * Jawhara media pipeline — stage 2: web derivatives + manifest.
 * For every id in media/catalog.json it picks the best available master
 *   media/overrides/<id>.*  >  media/enhanced/<id>.png  >  media/originals/<id>.*
 * and writes responsive AVIF + WebP files to public/media plus
 * src/data/media.manifest.json (the only thing the app reads).
 */
import sharp from "sharp";
import { readFile, writeFile, mkdir, access, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SATURATION = 0.84;
const WIDTHS = [480, 800, 1200, 1800];
const catalog = JSON.parse(await readFile(path.join(ROOT, "media/catalog.json"), "utf8"));
const exists = (p) => access(p).then(() => true, () => false);
const FORCE = process.argv.includes("--force");
const fresh = async (out, master) => !FORCE && (await exists(out)) && (await stat(out)).mtimeMs >= (await stat(master)).mtimeMs && (await stat(out)).size > 0;

async function findMaster(id) {
  for (const [dir, stage] of [["overrides", "override"], ["enhanced", "ai-enhanced"], ["originals", "original"]]) {
    const folder = path.join(ROOT, "media", dir, path.dirname(id));
    if (!(await exists(folder))) continue;
    const hit = (await readdir(folder)).find((f) => path.parse(f).name === path.basename(id));
    if (hit) return { file: path.join(folder, hit), stage };
  }
  return null;
}

let report = {};
try { report = Object.fromEntries(JSON.parse(await readFile(path.join(ROOT, "media/enhanced/enhance-report.json"), "utf8")).map((r) => [r.id, r])); } catch {}

const manifest = { generatedAt: new Date().toISOString(), origin: catalog.origin, unavailable: catalog.unavailable, assets: {} };
for (const [id, meta] of Object.entries(catalog.assets)) {
  const master = await findMaster(id);
  if (!master) { console.warn("missing master for", id); continue; }
  // `crop` (catalog.json): fractions trimmed from left, top, right, bottom — baked-in corners, frames and badges.
  // SATURATION: one calm, consistent grade across phone, drone and brochure photographs.
  const full = await sharp(master.file).metadata();
  const [cl, ct, cr, cb] = meta.crop ?? [0, 0, 0, 0];
  const left = Math.round(cl * full.width), top = Math.round(ct * full.height);
  const width = Math.round(full.width * (1 - cl - cr)), height = Math.round(full.height * (1 - ct - cb));
  const img = sharp(master.file).extract({ left, top, width, height }).modulate({ saturation: SATURATION });
  const outDir = path.join(ROOT, "public/media", path.dirname(id));
  await mkdir(outDir, { recursive: true });
  const widths = WIDTHS.filter((w) => w <= width);
  if (!widths.length) widths.push(width);
  for (const w of widths) {
    const base = path.join(outDir, `${path.basename(id)}-${w}`);
    // incremental: skip derivatives that are newer than their master (use --force to rebuild)
    if (!(await fresh(base + ".avif", master.file))) await img.clone().resize({ width: w }).avif({ quality: 58, effort: 3 }).toFile(base + ".avif");
    if (!(await fresh(base + ".webp", master.file))) await img.clone().resize({ width: w }).webp({ quality: 80 }).toFile(base + ".webp");
  }
  // the silver print (tools/silver.py), same crop, written beside the colour file as <id>-silver-<width>
  const print = path.join(ROOT, "media/silver", id + ".png");
  let silver;
  if (await exists(print)) {
    const p = await sharp(print).metadata();
    const box = { left: Math.round(cl * p.width), top: Math.round(ct * p.height), width: Math.round(p.width * (1 - cl - cr)), height: Math.round(p.height * (1 - ct - cb)) };
    silver = [480, 800, 1200, 1800, 2600].filter((w) => w <= box.width);
    await Promise.all(silver.map(async (w) => {
      const base = path.join(outDir, `${path.basename(id)}-silver-${w}`), im = sharp(print).extract(box).resize({ width: w });
      if (!(await fresh(base + ".avif", print))) await im.clone().avif({ quality: 54, effort: 3, chromaSubsampling: "4:2:0" }).toFile(base + ".avif");
      if (!(await fresh(base + ".webp", print))) await im.clone().webp({ quality: 76 }).toFile(base + ".webp");
    }));
  } else silver = (await readdir(outDir)).filter((f) => f.startsWith(path.basename(id) + "-silver-") && f.endsWith(".webp")).map((f) => +f.match(/(\d+)\.webp$/)[1]).sort((a, b) => a - b);
  const tiny = await img.clone().resize({ width: 16 }).webp({ quality: 40 }).toBuffer();
  const { dominant } = await img.clone().resize(64).stats();
  const r = report[id];
  manifest.assets[id] = {
    ...meta,
    type: "image",
    stage: master.stage,
    source: r ? r.source : path.relative(ROOT, master.file),
    sourceResolution: r ? r.sourceSize : [width, height],
    masterResolution: [width, height],
    process: master.stage === "ai-enhanced" && r ? r.process : [],
    ratio: +(width / height).toFixed(4),
    widths,
    ...(silver.length ? { silver } : {}),
    base: `/media/${id}`,
    placeholder: `data:image/webp;base64,${tiny.toString("base64")}`,
    color: `rgb(${dominant.r},${dominant.g},${dominant.b})`,
  };
  console.log(id, master.stage, `${width}x${height}`, widths.join("/"));
}
await writeFile(path.join(ROOT, "media/manifest.full.json"), JSON.stringify(manifest, null, 2));
const slim = Object.fromEntries(Object.entries(manifest.assets).map(([id, { alt, ratio, widths, silver, base, color }]) => [id, { alt, ratio, widths, ...(silver ? { silver } : {}), base, color }]));
await writeFile(path.join(ROOT, "src/data/media.manifest.json"), JSON.stringify({ assets: slim }));
console.log(`\n${Object.keys(manifest.assets).length} assets -> src/data/media.manifest.json`);
