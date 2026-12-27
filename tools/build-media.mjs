#!/usr/bin/env node
/**
 * Jawhara media pipeline — stage 2: web derivatives + manifest.
 * For every id in media/catalog.json it picks the best available master
 *   media/overrides/<id>.*  >  media/colour/<id>.jpg (tools/colour.py)  >  media/graded/<id>.jpg (tools/riwaq.py)  >  media/level/<id>.jpg (tools/level.py)  >  media/natural/<id>.jpg  >  media/enhanced/<id>.png  >  media/originals/<id>.*
 * and writes responsive AVIF + WebP files to public/media plus
 * src/data/media.manifest.json (the only thing the app reads).
 */
import sharp from "sharp";
import { readFile, writeFile, mkdir, access, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WIDTHS = [480, 800, 1200, 1800, 2400];
const catalog = JSON.parse(await readFile(path.join(ROOT, "media/catalog.json"), "utf8"));
const exists = (p) => access(p).then(() => true, () => false);
const FORCE = process.argv.includes("--force");
const fresh = async (out, master) => !FORCE && (await exists(out)) && (await stat(out)).mtimeMs >= (await stat(master)).mtimeMs && (await stat(out)).size > 0;

async function findMaster(id) {
  for (const [dir, stage] of [["overrides", "override"], ["colour", "colour"], ["graded", "graded"], ["level", "level"], ["natural", "natural"], ["enhanced", "ai-enhanced"], ["originals", "original"]]) {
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
const build = async ([id, meta]) => {
  const from = meta.from ?? id; // a detail is a part of another photograph (`from` + `crop`)
  const master = await findMaster(from);
  if (!master) { console.warn("missing master for", id); return; }
  // `crop` (catalog.json): fractions trimmed from left, top, right, bottom — baked-in corners, frames and badges.
  const full = await sharp(master.file).metadata();
  const [cl, ct, cr, cb] = meta.crop ?? [0, 0, 0, 0];
  const left = Math.round(cl * full.width), top = Math.round(ct * full.height);
  const width = Math.min(full.width - left, Math.round(full.width * (1 - cl - cr))), height = Math.min(full.height - top, Math.round(full.height * (1 - ct - cb)));
  const img = sharp(master.file).extract({ left, top, width, height });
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
  // the black-and-white print (tools/silver.py), same crop, written beside the colour file as <id>-silver-<width>
  const print = path.join(ROOT, "media/silver", from + ".png");
  let silver = [];
  if (await exists(print)) {
    const m = await sharp(print).metadata(), box = { left: Math.round(cl * m.width), top: Math.round(ct * m.height), width: Math.round(m.width * (1 - cl - cr)), height: Math.round(m.height * (1 - ct - cb)) }; box.width = Math.min(box.width, m.width - box.left); box.height = Math.min(box.height, m.height - box.top);
    silver = WIDTHS.filter((w) => w <= box.width); if (!silver.length) silver = [box.width];
    for (const w of silver) {
      const base = path.join(outDir, `${path.basename(id)}-silver-${w}`), im = sharp(print).extract(box).resize({ width: w });
      if (!(await fresh(base + ".avif", print))) await im.clone().avif({ quality: 56, effort: 4, chromaSubsampling: "4:2:0" }).toFile(base + ".avif");
      if (!(await fresh(base + ".webp", print))) await im.clone().webp({ quality: 78 }).toFile(base + ".webp");
    }
  }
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
    process: !r ? [] : master.stage === "ai-enhanced" ? r.process : ["natural", "level", "graded", "colour"].includes(master.stage) ? [...(master.stage === "colour" ? ["exposure and colour evened, tint removed (tools/colour.py)"] : []), ...(master.stage === "graded" ? ["sky graded to one common blue (tools/riwaq.py)"] : []), ...(master.stage === "level" ? ["camera tilt partly corrected (tools/level.py)"] : []), "original colour and tone", "fine detail 40% from super-resolution"] : [],
    ratio: +(width / height).toFixed(4),
    widths,
    ...(silver.length ? { silver } : {}),
    base: `/media/${id}`,
    placeholder: `data:image/webp;base64,${tiny.toString("base64")}`,
    color: `rgb(${dominant.r},${dominant.g},${dominant.b})`,
  };
  console.log(id, master.stage, `${width}x${height}`, widths.join("/"));
};
const todo = Object.entries(catalog.assets), order = todo.map(([id]) => id);
await Promise.all(Array.from({ length: 4 }, async () => { while (todo.length) await build(todo.shift()); }));
manifest.assets = Object.fromEntries(order.filter((id) => manifest.assets[id]).map((id) => [id, manifest.assets[id]]));
await writeFile(path.join(ROOT, "media/manifest.full.json"), JSON.stringify(manifest, null, 2));
const slim = Object.fromEntries(Object.entries(manifest.assets).map(([id, { alt, ratio, widths, silver, base, color }]) => [id, { alt, ratio, widths, ...(silver ? { silver } : {}), base, color }]));
await writeFile(path.join(ROOT, "src/data/media.manifest.json"), JSON.stringify({ assets: slim }));
console.log(`\n${Object.keys(manifest.assets).length} assets -> src/data/media.manifest.json`);
