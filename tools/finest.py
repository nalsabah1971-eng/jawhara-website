#!/usr/bin/env python3
"""
The photographs at their finest: super-resolution by two restoration networks together, media/originals -> media/natural/<id>.jpg.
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
TILE, PAD, TALL, FRAME, DAT, DETAIL = 192, 16, 1300, 900, .6, .85  # FRAME: a frame of a 720p film holds less than a photograph
# Lettering is never guessed at: inside these boxes (left, top, right, bottom, in shares of the picture) every sign keeps the detail of the original file.
SIGNS = {
    "salwa-tower/photo-palms": [(.468, .19, .525, .36), (.49, .595, .55, .615)],
    "downtown-tower/photo-front": [(.52, .01, .575, .13), (.32, .73, .55, .80), (.58, .77, .73, .82), (.59, .94, .68, .98)],
    "pearl-towers/photo-avenue": [(.285, .08, .335, .235), (.49, .76, .64, .83)],
    "shaikha-tower/exterior-twin-signage": [(.66, .24, .79, .70), (.35, .15, .47, .24), (.22, .21, .35, .29)],
    "silk-tower/exterior-street-a": [(0, .64, 1, .79), (0, .93, .36, 1)],
    "downtown-tower/photo-whole": [(.54, .02, .60, .12), (.27, .10, .32, .23), (.37, .545, .75, .61), (.59, .69, .69, .74), (.90, .65, 1, .77), (0, .70, .24, .81), (.16, .77, .23, .89), (.52, .77, .84, .85)],
    "shaikha-tower/photo-twins": [(.29, .04, .45, .13), (.46, .06, .62, .13)], "shaikha-tower/ig-crown": [(.14, .08, .55, .30), (.74, .2, 1, 1)], "shaikha-tower/ig-gardens": [(0, .56, .18, .63)],
    "shaikha-tower/exterior-aerial-coast": [(.60, .30, .76, .82)], "silk-tower/photo-crown": [(.12, .27, .93, .36)],
    "downtown-tower/ig-base": [(.28, .28, .82, .43), (.48, .4, .8, .58)], "downtown-tower/ig-car-park": [(.48, .33, .78, .46)],
    "salwa-tower/ig-city": [(.54, .34, .65, .61)], "salwa-tower/ig-aerial-stadium": [(.74, .33, .9, .70)], "salwa-tower/ig-aerial-signage": [(.36, .38, .48, 1)],
    "pearl-towers/ig-pearls-coast": [(.34, .38, .52, .68)], "pearl-towers/ig-small-office": [(.5, .4, .95, .65)],
    "al-jawhara-tower/photo-avenue": [(.37, .80, .80, 1)],
}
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

def signs(name, a, base):
    """a: the restored picture, base: the original enlarged. Returns a, with the signs of the original."""
    m = Image.new("L", base.size); W, H = base.size
    for l, t, r, b in SIGNS.get(name, []): m.paste(255, (round(l * W), round(t * H), round(r * W), round(b * H)))
    m = f(m.filter(ImageFilter.GaussianBlur(5)))[..., None] / 255
    return a * (1 - m) + f(base) * m

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--models", required=True); ap.add_argument("--only", nargs="*"); ap.add_argument("--threads", type=int, default=4); o = ap.parse_args()
    torch.set_num_threads(o.threads); nets = {n: ModelLoader().load_from_file(str(Path(o.models) / f"{n}.pth")).eval() for n in ("x4plus", "dat")}
    for i in o.only or SEVEN:
        t = time.time(); (name, im), = prepare(next((SRC / i).parent.glob(Path(i).name + ".*")))
        k = min(1, (FRAME if "/ig-" in name else TALL) / im.height); small = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)  # a soft telephone file holds no more than this
        size = (im.width * 2, im.height * 2); e, base = run(nets, small).resize(size, Image.LANCZOS), im.resize(size, Image.LANCZOS)
        soft = lambda p: f(p.filter(ImageFilter.GaussianBlur(5))); low = soft(base)
        a = low + (1 - DETAIL) * (f(base) - low) + DETAIL * (f(e) - soft(e))
        a = signs(name, a, base); Image.fromarray((a + .5).clip(0, 255).astype("u1")).save(ROOT / f"media/natural/{name}.jpg", quality=96, subsampling=0); print(name, size, round(time.time() - t), "s", flush=True)
