// The cut-outs of tools/cutout.py, in the two sizes the skyline loads: public/stage/<slug>-1024.webp and -2048.webp (never larger than the photograph).
import sharp from "sharp";
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
const IN = new URL("../media/cut/", import.meta.url).pathname, OUT = new URL("../public/stage/", import.meta.url).pathname;
await mkdir(OUT, { recursive: true });
const sizes = {};
for (const f of (await readdir(IN)).filter((n) => n.endsWith(".png"))) {
  const slug = f.replace(".png", ""), { width, height } = await sharp(IN + f).metadata();
  sizes[slug] = [width, height];
  for (const h of [1024, 2048]) {
    const to = `${OUT}${slug}-${h}.webp`;
    await sharp(IN + f).resize({ height: Math.min(h, height), kernel: "lanczos3" }).sharpen({ sigma: 0.6, m1: 0.4, m2: 1.2 }).webp({ quality: h === 1024 ? 80 : 84, alphaQuality: 95, effort: 6, smartSubsample: true }).toFile(to);
    console.log(to.split("/").pop(), Math.round((await stat(to)).size / 1024) + " KB");
  }
}
await writeFile(new URL("../src/stage/sizes.json", import.meta.url), JSON.stringify(sizes, null, 1) + "\n");
