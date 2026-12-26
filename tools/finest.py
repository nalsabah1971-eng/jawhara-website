#!/usr/bin/env python3
"""
The seven photographs of the towers at their finest: super-resolution by two restoration networks together, media/originals -> media/natural/<id>.jpg.
DAT2 (4xRealWebPhoto_v4, 60%) keeps texture and thin steel; Real-ESRGAN x4plus (40%) keeps long edges clean. Colour, light and contrast stay those of the original file.
Both restore what was photographed and compressed: they are not generative models, are given no text, and nothing is painted or added. Open sky skips the slower one.
    python3 tools/finest.py --models <dir>        then: riwaq.py, silver.py --only riwaq/…, npm run media       (pip install spandrel)
Weights: github.com/Phhofm/models 4xRealWebPhoto_v4_dat2 (as dat.pth), github.com/xinntao/Real-ESRGAN v0.1.0 RealESRGAN_x4plus (as x4plus.pth)
"""
import argparse, sys, time
from pathlib import Path
import numpy as np, torch
from PIL import Image, ImageFilter
from spandrel import ModelLoader
sys.path.insert(0, str(Path(__file__).resolve().parent))
from enhance import prepare, ROOT, SRC
SEVEN = ["al-jawhara-tower/photo-avenue", "silk-tower/exterior-street-a", "shaikha-tower/exterior-twin-signage", "salwa-tower/photo-palms",
         "downtown-tower/photo-front", "pearl-towers/photo-avenue", "pearl-towers/photo-dusk"]
TILE, PAD, TALL, DAT, DETAIL = 192, 16, 1300, .6, .85
f = lambda im: np.asarray(im, "f4")

def run(nets, im):
    a = f(im) / 255; H, W = a.shape[:2]; out = np.zeros((H * 4, W * 4, 3), "f4"); sum_ = np.zeros((H * 4, W * 4, 1), "f4")
    for y in range(0, H, TILE):
        for x in range(0, W, TILE):
            y0, x0, y1, x1 = max(y - PAD, 0), max(x - PAD, 0), min(y + TILE + PAD, H), min(x + TILE + PAD, W)
            part = a[y0:y1, x0:x1]; t = torch.from_numpy(part.copy()).permute(2, 0, 1)[None]
            flat = np.abs(np.diff(part.mean(2), axis=0)).max() < .05  # nothing but sky
            with torch.no_grad(), torch.autocast("cpu", torch.bfloat16):
                o = nets["x4plus"](t).float()
                if not flat: o = (1 - DAT) * o + DAT * nets["dat"](t).float()
            o = o.clamp(0, 1)[0].permute(1, 2, 0).numpy()
            ramp = lambda n, lo, hi: np.minimum(np.where(lo, np.minimum((np.arange(n) + 1) / (PAD * 8), 1), 1), np.where(hi, np.minimum((n - np.arange(n)) / (PAD * 8), 1), 1))  # tiles fade into each other
            w = (ramp(o.shape[0], y0 > 0, y1 < H)[:, None] * ramp(o.shape[1], x0 > 0, x1 < W)[None])[..., None].astype("f4")
            out[y0 * 4:y1 * 4, x0 * 4:x1 * 4] += o * w; sum_[y0 * 4:y1 * 4, x0 * 4:x1 * 4] += w
    return Image.fromarray((out / sum_ * 255 + .5).clip(0, 255).astype("u1"))

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--models", required=True); ap.add_argument("--only", nargs="*"); o = ap.parse_args()
    torch.set_num_threads(4); nets = {n: ModelLoader().load_from_file(str(Path(o.models) / f"{n}.pth")).eval() for n in ("x4plus", "dat")}
    for i in o.only or SEVEN:
        t = time.time(); (name, im), = prepare(next((SRC / i).parent.glob(Path(i).name + ".*")))
        k = min(1, TALL / im.height); small = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)  # a soft telephone file holds no more than this
        size = (im.width * 2, im.height * 2); e, base = run(nets, small).resize(size, Image.LANCZOS), im.resize(size, Image.LANCZOS)
        soft = lambda p: f(p.filter(ImageFilter.GaussianBlur(5))); low = soft(base)
        a = low + (1 - DETAIL) * (f(base) - low) + DETAIL * (f(e) - soft(e))
        Image.fromarray((a + .5).clip(0, 255).astype("u1")).save(ROOT / f"media/natural/{name}.jpg", quality=96, subsampling=0); print(name, size, round(time.time() - t), "s", flush=True)
