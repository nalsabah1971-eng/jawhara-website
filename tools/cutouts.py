#!/usr/bin/env python3
"""
Jawhara media pipeline — tower cut-outs.

Separates each tower from its sky so it can stand full height in the page, and samples that same
photograph's sky for the tower's page colour. The building itself is untouched: no pixel of the tower is
generated, moved or redrawn. What is removed is only what surrounds it (sky, neighbours, street).

  1. BiRefNet (ONNX) predicts the matte at 1024 px.          --masks <dir> caches it
  2. A guided filter snaps the matte to the full-resolution edges (lattice, antennas, lettering).
  3. `rotate` straightens a leaning photograph; `drop` polygons remove neighbouring buildings, `crop` trims to the clean part of the tower.
Writes public/media/cutouts/<slug>-<h>.(avif|webp) and src/data/cutouts.json

Usage: python3 tools/cutouts.py --model BiRefNet-general-epoch_244.onnx --masks <dir>
Weights: https://github.com/danielgatis/rembg/releases/tag/v0.0.0   (MIT)
"""
import argparse, json, subprocess, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image, ImageDraw
ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "media/enhanced", ROOT / "public/media/cutouts"
HEIGHTS = [900, 1500, 2300]
SAT = 0.84  # same calm-down as tools/build-media.mjs
# crop: left, top, right, bottom as fractions of the photograph. sky: x-range used to sample the sky.
JOBS = {
  "al-jawhara-tower": dict(id="al-jawhara-tower/exterior-aerial-sea", crop=(0.36, 0.03, 0.995, 0.955), sky=(0.02, 0.35, 0.02, 0.44)),
  "shaikha-tower":    dict(id="shaikha-tower/exterior-twin-signage", crop=(0.2, 0.05, 0.84, 0.93), sky=(0.02, 0.2, 0.02, 0.34)),
  "downtown-tower":   dict(id="downtown-tower/exterior-street", crop=(0.0, 0.0, 0.99, 0.93), sky=(0.02, 0.16, 0.03, 0.4),
                           drop=[[(0.83, 0.17), (1, 0.17), (1, 0.80), (0.935, 0.72), (0.79, 0.5), (0.845, 0.44)]]),
  "pearl-tower-1":    dict(id="pearl-towers/exterior-street", crop=(0.17, 0.0, 0.9, 0.86), sky=(0.02, 0.16, 0.02, 0.35)),
  "pearl-tower-2":    dict(id="pearl-towers/ig-pearls-sea", crop=(0.14, 0.37, 0.67, 1.0), sky=(0.02, 0.3, 0.02, 0.42),
                           drop=[[(0.655, 0.6), (1, 0.6), (1, 1), (0.642, 1)]]),
  "silk-tower":       dict(id="silk-tower/exterior-street-b", rotate=9, crop=(0.0, 0.0, 1.0, 0.632), sky=(0.68, 0.99, 0.02, 0.3),
                           drop=[[(0.905, 0.39), (1, 0.39), (1, 0.585)], [(0, 0.79), (0.28, 0.772), (1, 0.632), (1, 1), (0, 1)]]),
  "salwa-tower":      dict(id="salwa-tower/exterior-street-palms", crop=(0.1, 0.1, 0.93, 0.672), sky=(0.6, 0.97, 0.02, 0.5)),
}

def matte(model, im, cache):
    if cache.exists(): return np.asarray(Image.open(cache).convert("L")).astype(np.float32) / 255
    import onnxruntime as ort
    so = ort.SessionOptions(); so.enable_cpu_mem_arena = False; so.enable_mem_pattern = False
    s = ort.InferenceSession(model, so, providers=["CPUExecutionProvider"])
    x = np.asarray(im.resize((1024, 1024), Image.LANCZOS)).astype(np.float32) / 255
    x = ((x - [.485, .456, .406]) / [.229, .224, .225]).transpose(2, 0, 1)[None].astype(np.float32)
    o = 1 / (1 + np.exp(-s.run(None, {s.get_inputs()[0].name: x})[0][0, 0]))
    m = Image.fromarray((o * 255).astype(np.uint8)).resize(im.size, Image.BICUBIC); m.save(cache)
    return np.asarray(m).astype(np.float32) / 255

def guided(I, p, r=14, eps=1e-4):
    b = lambda a: cv2.boxFilter(a, -1, (2*r+1, 2*r+1))
    mI, mp = b(I), b(p); a = (b(I*p) - mI*mp) / (b(I*I) - mI*mI + eps); c = mp - a*mI
    return b(a) * I + b(c)

def desat(a):
    y = a @ np.array([.2126, .7152, .0722], np.float32); return np.clip(y[..., None] + (a - y[..., None]) * SAT, 0, 1)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--model"); ap.add_argument("--masks", required=True); ap.add_argument("--only")
    A = ap.parse_args(); OUT.mkdir(parents=True, exist_ok=True); dst = ROOT / "src/data/cutouts.json"
    data = json.loads(dst.read_text()) if dst.exists() else {}
    for slug, j in JOBS.items():
        if A.only and slug != A.only: continue
        im = Image.open(SRC / (j["id"] + ".png")).convert("RGB"); W, H = im.size
        rgb = np.asarray(im).astype(np.float32) / 255
        m = matte(A.model, im, Path(A.masks) / (j["id"].replace("/", "__") + ".png"))
        g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
        f = guided(g, m); f = np.where(m > .97, 1, np.where(m < .02, 0, f)); f = np.clip((f - .12) / .76, 0, 1)
        if j.get("drop"):
            k = Image.new("L", im.size, 255); d = ImageDraw.Draw(k)
            for poly in j["drop"]: d.polygon([(x*W, y*H) for x, y in poly], fill=0)
            f = f * cv2.GaussianBlur(np.asarray(k).astype(np.float32) / 255, (0, 0), 1.2)
        rgb = desat(rgb)
        x0, x1, y0, y1 = j["sky"]
        def tone(ya, yb):
            box = np.s_[int(ya*H):int(yb*H), int(x0*W):int(x1*W)]; px = rgb[box][m[box] < .03]
            return "#%02x%02x%02x" % tuple(int(v*255+.5) for v in np.median(px, axis=0))
        span = y1 - y0
        sky = [tone(y0, y0 + span*.2), tone(y1 - span*.2, y1)]
        out = Image.fromarray((np.dstack([rgb, f]) * 255 + .5).astype(np.uint8), "RGBA")
        if j.get("rotate"): out = out.rotate(-j["rotate"], Image.BICUBIC, expand=True)  # straighten a leaning photograph
        L, T, R, B = j["crop"]; w, h = out.size; out = out.crop((int(L*w), int(T*h), int(R*w), int(B*h)))
        bb = out.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox(); out = out.crop((bb[0], bb[1], bb[2], out.height))
        for h in HEIGHTS:
            h = min(h, out.height); o = out.resize((round(out.width*h/out.height), h), Image.LANCZOS)
            t = Path(A.masks) / "t.png"; o.save(t)
            for e, opt in (("webp", "{quality:80,alphaQuality:90}"), ("avif", "{quality:56,effort:4}")):
                subprocess.run(["node", "-e", f"require('sharp')('{t}').{e}({opt}).toFile('{OUT}/{slug}-{h}.{e}').catch(x=>{{console.error(x);process.exit(1)}})"], cwd=ROOT, check=True)
        hs = sorted({min(h, out.height) for h in HEIGHTS})
        data[slug] = dict(source=j["id"], ratio=round(out.width/out.height, 4), heights=hs, sky=sky)
        print(slug, out.size, sky, flush=True)
    dst.write_text(json.dumps(data, indent=2))
main()
