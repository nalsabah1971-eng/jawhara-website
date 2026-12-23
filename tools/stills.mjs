#!/usr/bin/env node
/**
 * Still pictures of the skyline, for browsers that cannot draw it (src/stage/Stage.tsx).
 * Run after changing src/stage: `npm run dev` in one window, then `npm run stills`. Needs Playwright with Chromium.
 */
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)("playwright");
const URL_ = process.env.DEV_URL ?? "http://localhost:5173", OUT = "public/stage/still";
const towers = ["al-jawhara-tower", "silk-tower", "shaikha-tower", "downtown-tower", "salwa-tower", "pearl-tower-2", "pearl-tower-1"];
const SHOTS = [["sky"], ["sky", "dusk"], ["band"], ["band", "night"], ["band", "before", 0], ["far"], ["near:al-jawhara-tower", "night"], ...towers.map((t) => [`near:${t}`])];
await mkdir(OUT, { recursive: true });
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
await Promise.all([["", "/", 1440, 960], ["-ar", "/ar/", 1440, 960], ["-tall", "/", 900, 1560]].map(async ([suffix, path, width, height]) => {
  const p = await b.newPage({ viewport: { width, height } });
  await p.goto(URL_ + path); await p.waitForFunction(() => window.stage?.started); await p.evaluate(() => { const e = window.stage; cancelAnimationFrame(e.raf); e.raf = 1; e.intro = -1; });
  await p.addStyleTag({ content: "#root > :not(.stage), #main, .nav, .footer, .consent, .cbar { display: none !important }" });
  for (const [shot, hour, build] of SHOTS) {
    await p.evaluate(([shot, hour, build]) => { const e = window.stage; e.queue.forEach((f) => f()); e.queue = []; e.aim({ from: { shot, hour, build } }, e.goal); e.cur.set(e.goal); e.draw(); }, [shot, hour, build]);
    await p.waitForTimeout(250);
    await sharp(await p.screenshot()).webp({ quality: 80 }).toFile(`${OUT}/${(shot + (hour ? `-${hour}` : "")).replace("near:", "near-")}${suffix}.webp`);
  }
}));
await b.close(); console.log(`stills: ${SHOTS.length * 3} pictures`);
